"""API views for Kairali Sweets storefront, dummy Razorpay checkout, and admin panel."""

from datetime import timedelta
from decimal import Decimal
import secrets
import uuid

from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.core.files.storage import default_storage
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Count, Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import (
    Category,
    CorporateInquiry,
    Coupon,
    CustomerVideoReview,
    EmailOTP,
    NewsletterSubscriber,
    Order,
    Product,
    Review,
)
from .serializers import (
    CategorySerializer,
    CorporateInquirySerializer,
    CouponSerializer,
    CreateOrderSerializer,
    CustomerVideoReviewSerializer,
    NewsletterSubscriberSerializer,
    OrderSerializer,
    ProductDetailSerializer,
    ProductSerializer,
    RegisterSerializer,
    ReviewSerializer,
    UserSerializer,
)


@api_view(["GET"])
def health_check(request):
    """Simple health probe for backend readiness."""
    return Response(
        {
            "status": "ok",
            "service": "kairali-sweets-api",
            "razorpay_mode": settings.RAZORPAY_MODE,
        }
    )


@api_view(["GET"])
def storefront_home(request):
    """Aggregated payload for Kairali Sweets homepage (Fulva-inspired sections)."""
    categories = Category.objects.filter(is_active=True)
    active_products = Product.objects.filter(is_active=True).select_related("category")
    bestsellers = active_products.filter(is_bestseller=True)[:8]
    trending = active_products.filter(is_trending=True)[:8]
    festive = active_products.filter(is_festive=True)[:6]
    deals = active_products.filter(is_deal=True)[:6]
    featured_reviews = Review.objects.filter(is_featured=True).select_related("product")[:6]
    video_reviews = CustomerVideoReview.objects.filter(is_active=True).select_related("product")[:8]

    return Response(
        {
            "categories": CategorySerializer(categories, many=True).data,
            "bestsellers": ProductSerializer(bestsellers, many=True).data,
            "trending": ProductSerializer(trending, many=True).data,
            "festive": ProductSerializer(festive, many=True).data,
            "deals": ProductSerializer(deals, many=True).data,
            "featured_reviews": [
                {
                    **ReviewSerializer(r).data,
                    "product_title": r.product.title,
                    "product_slug": r.product.slug,
                }
                for r in featured_reviews
            ],
            "video_reviews": CustomerVideoReviewSerializer(video_reviews, many=True).data,
            "metrics": {
                "happy_customers": "1,25,000+",
                "halwa_varieties": active_products.count(),
                "preservatives": "0%",
                "rating": "4.9",
            },
        }
    )


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).select_related("category")
        category_slug = self.request.query_params.get("category")
        tag = self.request.query_params.get("tag")
        search = self.request.query_params.get("search")
        sort = self.request.query_params.get("sort")

        if category_slug:
            if category_slug == "festive-editions":
                qs = qs.filter(Q(category__slug=category_slug) | Q(is_festive=True))
            else:
                qs = qs.filter(category__slug=category_slug)
        if tag == "bestseller":
            qs = qs.filter(is_bestseller=True)
        elif tag == "trending":
            qs = qs.filter(is_trending=True)
        elif tag == "festive":
            qs = qs.filter(is_festive=True)
        elif tag == "deal":
            qs = qs.filter(is_deal=True)

        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(subtitle__icontains=search)
                | Q(description__icontains=search)
                | Q(category__name__icontains=search)
            )

        if sort == "price_asc":
            qs = qs.order_by("price")
        elif sort == "price_desc":
            qs = qs.order_by("-price")
        elif sort == "rating":
            qs = qs.order_by("-rating")
        else:
            qs = qs.order_by("-is_bestseller", "-created_at")

        return qs


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True).select_related("category")
    serializer_class = ProductDetailSerializer
    lookup_field = "slug"


@api_view(["POST"])
def create_product_review(request, slug):
    product = get_object_or_404(Product, slug=slug, is_active=True)
    order_number = str(request.data.get("order_number", "")).strip().upper()

    is_verified_buyer = False
    if request.user.is_authenticated and not request.user.is_staff:
        is_verified_buyer = Order.objects.filter(
            user=request.user,
            payment_status="PAID",
            items__product=product,
        ).exists()

    if not is_verified_buyer and order_number:
        is_verified_buyer = Order.objects.filter(
            order_number=order_number,
            payment_status="PAID",
            items__product=product,
        ).exists()

    if not is_verified_buyer:
        return Response(
            {"detail": "Only customers who have purchased this product can write a review."},
            status=status.HTTP_403_FORBIDDEN,
        )

    serializer = ReviewSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    review = serializer.save(product=product)

    agg = product.reviews.aggregate(avg=Sum("rating"), cnt=Count("id"))
    if agg["cnt"]:
        product.review_count = agg["cnt"]
        product.rating = (Decimal(agg["avg"]) / Decimal(agg["cnt"])).quantize(
            Decimal("0.01")
        )
        product.save(update_fields=["review_count", "rating"])

    return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def validate_coupon(request):
    code = str(request.data.get("code", "")).strip().upper()
    subtotal = Decimal(str(request.data.get("subtotal", "0")))
    if not code:
        return Response({"valid": False, "message": "Enter a coupon code."}, status=400)

    coupon = Coupon.objects.filter(code=code, is_active=True).first()
    if not coupon:
        return Response(
            {"valid": False, "message": "Invalid or expired coupon code."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if subtotal < coupon.min_order_amount:
        return Response(
            {
                "valid": False,
                "message": f"Minimum order of ₹{coupon.min_order_amount} required for {coupon.code}.",
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    discount = coupon.compute_discount(subtotal)
    return Response(
        {
            "valid": True,
            "code": coupon.code,
            "discount_amount": str(discount),
            "description": coupon.description,
        }
    )


@api_view(["POST"])
def create_order(request):
    serializer = CreateOrderSerializer(data=request.data, context={"request": request})
    serializer.is_valid(raise_exception=True)
    order = serializer.save()

    return Response(
        {
            "order": OrderSerializer(order).data,
            "razorpay": {
                "mode": settings.RAZORPAY_MODE,
                "key_id": settings.RAZORPAY_KEY_ID,
                "order_id": order.razorpay_order_id,
                "amount": int(order.total_amount * 100),
                "currency": "INR",
                "name": "Kairali Sweets",
                "description": f"Order {order.order_number} - Artisanal Kerala Mithai",
            },
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
def verify_dummy_payment(request, order_number):
    """Simulate Razorpay payment signature verification for demo mode."""
    order = get_object_or_404(Order, order_number=order_number)
    outcome = request.data.get("outcome", "success")

    if outcome == "failed":
        order.payment_status = "FAILED"
        order.status = "PENDING"
        order.save(update_fields=["payment_status", "status", "updated_at"])
        return Response(
            {"verified": False, "order": OrderSerializer(order).data},
            status=status.HTTP_400_BAD_REQUEST,
        )

    order.razorpay_payment_id = request.data.get(
        "razorpay_payment_id", f"pay_dummy_{uuid.uuid4().hex[:14]}"
    )
    order.razorpay_signature = request.data.get(
        "razorpay_signature", f"sig_dummy_{uuid.uuid4().hex[:20]}"
    )
    order.payment_status = "PAID"
    order.status = "CONFIRMED"
    order.save(
        update_fields=[
            "razorpay_payment_id",
            "razorpay_signature",
            "payment_status",
            "status",
            "updated_at",
        ]
    )

    return Response({"verified": True, "order": OrderSerializer(order).data})


@api_view(["GET"])
def track_order(request):
    order_number = request.query_params.get("order_number", "").strip().upper()
    phone = request.query_params.get("phone", "").strip()
    if not order_number:
        return Response(
            {"detail": "Please provide an order number."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    qs = Order.objects.prefetch_related("items").filter(order_number=order_number)
    if phone:
        qs = qs.filter(customer_phone__icontains=phone[-6:])

    order = qs.first()
    if not order:
        return Response(
            {"detail": "Order not found. Check your order number and phone."},
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response(OrderSerializer(order).data)


@api_view(["POST"])
def create_corporate_inquiry(request):
    serializer = CorporateInquirySerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    inquiry = serializer.save()
    return Response(
        CorporateInquirySerializer(inquiry).data, status=status.HTTP_201_CREATED
    )


@api_view(["POST"])
def subscribe_newsletter(request):
    email = str(request.data.get("email", "")).strip().lower()
    if not email:
        return Response({"detail": "Email is required."}, status=400)
    sub, created = NewsletterSubscriber.objects.get_or_create(email=email)
    return Response(
        {
            "subscribed": True,
            "created": created,
            "data": NewsletterSubscriberSerializer(sub).data,
        },
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )


# ---------------- Auth & Customer Account Views ----------------


def _issue_jwt_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    }


@api_view(["POST"])
def send_email_otp(request):
    """Generate and send a 6-digit OTP to customer email (Gmail SMTP or console fallback)."""
    email = str(request.data.get("email", "")).strip().lower()
    purpose = str(request.data.get("purpose", "REGISTER")).strip().upper()
    if purpose not in ("REGISTER", "LOGIN"):
        purpose = "REGISTER"

    try:
        validate_email(email)
    except DjangoValidationError:
        return Response(
            {"detail": "Please enter a valid email address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    User = get_user_model()
    if purpose == "REGISTER":
        if User.objects.filter(email__iexact=email).exists():
            return Response(
                {"detail": "This email is already registered. Please sign in instead."},
                status=status.HTTP_400_BAD_REQUEST,
            )
    else:
        customer = User.objects.filter(email__iexact=email).first()
        if not customer:
            return Response(
                {"detail": "No customer account found with this email."},
                status=status.HTTP_404_NOT_FOUND,
            )
        if customer.is_staff or customer.is_superuser:
            return Response(
                {"detail": "Please use a customer account here."},
                status=status.HTTP_403_FORBIDDEN,
            )

    EmailOTP.objects.filter(email=email, purpose=purpose, is_verified=False).delete()
    otp_code = f"{secrets.randbelow(900000) + 100000}"
    EmailOTP.objects.create(
        email=email,
        otp_code=otp_code,
        purpose=purpose,
        expires_at=timezone.now() + timedelta(minutes=10),
    )

    subject = "Your Kairali Sweets Verification Code"
    message = (
        f"Namaskaram!\n\n"
        f"Your Kairali Sweets verification OTP is: {otp_code}\n\n"
        f"This code is valid for 10 minutes. Do not share it with anyone.\n\n"
        f"Warm regards,\nKairali Sweets, Kozhikode"
    )
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [email], fail_silently=False)

    payload = {
        "sent": True,
        "email": email,
        "email_mode": getattr(settings, "EMAIL_MODE", "console"),
        "message": (
            f"Verification OTP sent to {email}."
            if getattr(settings, "EMAIL_MODE", "console") == "smtp"
            else f"OTP generated for {email} (SMTP not configured; console/dev mode active)."
        ),
    }
    if settings.DEBUG and getattr(settings, "EMAIL_MODE", "console") == "console":
        payload["dev_otp"] = otp_code
    return Response(payload, status=status.HTTP_200_OK)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        email = str(request.data.get("email", "")).strip().lower()
        otp_code = str(request.data.get("otp_code", "")).strip()
        if not otp_code:
            return Response(
                {"detail": "Please enter the 6-digit OTP sent to your email."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp_record = EmailOTP.objects.filter(
            email=email,
            otp_code=otp_code,
            purpose="REGISTER",
            is_verified=False,
            expires_at__gte=timezone.now(),
        ).first()
        if not otp_record:
            return Response(
                {"detail": "Invalid or expired OTP code. Please request a new OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        otp_record.is_verified = True
        otp_record.save(update_fields=["is_verified"])

        return Response(_issue_jwt_for_user(user), status=status.HTTP_201_CREATED)


@api_view(["POST"])
def customer_login(request):
    """Customer-only login (supports email/username + password, or email + OTP). Blocks staff accounts."""
    User = get_user_model()
    identifier = str(
        request.data.get("identifier") or request.data.get("username") or request.data.get("email") or ""
    ).strip()
    password = request.data.get("password")
    otp_code = str(request.data.get("otp_code", "")).strip()

    if not identifier:
        return Response(
            {"detail": "Email or username is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user_obj = User.objects.filter(
        Q(username__iexact=identifier) | Q(email__iexact=identifier)
    ).first()

    if not user_obj:
        return Response(
            {"detail": "Invalid credentials."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if user_obj.is_staff or user_obj.is_superuser:
        return Response(
            {"detail": "Please sign in with a customer account."},
            status=status.HTTP_403_FORBIDDEN,
        )

    if otp_code:
        otp_record = EmailOTP.objects.filter(
            email=user_obj.email.lower(),
            otp_code=otp_code,
            purpose="LOGIN",
            is_verified=False,
            expires_at__gte=timezone.now(),
        ).first()
        if not otp_record:
            return Response(
                {"detail": "Invalid or expired OTP code."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        otp_record.is_verified = True
        otp_record.save(update_fields=["is_verified"])
        return Response(_issue_jwt_for_user(user_obj), status=status.HTTP_200_OK)

    authed = authenticate(username=user_obj.username, password=password)
    if not authed:
        return Response(
            {"detail": "Invalid email/username or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    return Response(_issue_jwt_for_user(authed), status=status.HTTP_200_OK)


@api_view(["POST"])
def admin_login(request):
    """Separate admin-only authentication endpoint."""
    User = get_user_model()
    username = str(request.data.get("username", "")).strip()
    password = request.data.get("password", "")

    user_obj = User.objects.filter(
        Q(username__iexact=username) | Q(email__iexact=username)
    ).first()
    if not user_obj:
        return Response({"detail": "Invalid admin credentials."}, status=status.HTTP_401_UNAUTHORIZED)

    authed = authenticate(username=user_obj.username, password=password)
    if not authed or not authed.is_staff:
        return Response(
            {"detail": "Invalid admin credentials or insufficient permissions."},
            status=status.HTTP_403_FORBIDDEN,
        )

    return Response(_issue_jwt_for_user(authed), status=status.HTTP_200_OK)


class CustomTokenObtainPairView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            User = get_user_model()
            user = User.objects.filter(username=request.data.get("username")).first()
            if user:
                response.data["user"] = UserSerializer(user).data
        return response


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def current_user(request):
    return Response(UserSerializer(request.user).data)


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def my_orders(request):
    orders = (
        Order.objects.filter(Q(user=request.user) | Q(customer_email=request.user.email))
        .prefetch_related("items")
        .distinct()
    )
    return Response(OrderSerializer(orders, many=True).data)


# ---------------- Admin Panel API Views ----------------


@api_view(["GET"])
@permission_classes([permissions.IsAdminUser])
def admin_dashboard_stats(request):
    total_orders = Order.objects.count()
    paid_revenue = (
        Order.objects.filter(payment_status="PAID")
        .exclude(status="CANCELLED")
        .aggregate(total=Sum("total_amount"))["total"]
        or Decimal("0.00")
    )
    pending_orders = Order.objects.filter(status__in=["PENDING", "CONFIRMED"]).count()
    low_stock_products = Product.objects.filter(stock__lte=15, is_active=True).count()
    total_products = Product.objects.count()
    new_inquiries = CorporateInquiry.objects.filter(status="NEW").count()

    recent_orders = Order.objects.prefetch_related("items")[:6]
    category_breakdown = (
        Category.objects.annotate(product_count=Count("products"))
        .values("id", "name", "slug", "product_count")
        .order_by("display_order")
    )

    return Response(
        {
            "kpis": {
                "total_revenue": float(paid_revenue),
                "total_orders": total_orders,
                "pending_orders": pending_orders,
                "low_stock_products": low_stock_products,
                "total_products": total_products,
                "new_inquiries": new_inquiries,
            },
            "recent_orders": OrderSerializer(recent_orders, many=True).data,
            "category_breakdown": list(category_breakdown),
        }
    )


class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAdminUser]


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().select_related("category")
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().prefetch_related("items")
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAdminUser]
    http_method_names = ["get", "patch", "delete", "head", "options"]


class AdminCouponViewSet(viewsets.ModelViewSet):
    queryset = Coupon.objects.all().order_by("-created_at")
    serializer_class = CouponSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminCorporateInquiryViewSet(viewsets.ModelViewSet):
    queryset = CorporateInquiry.objects.all()
    serializer_class = CorporateInquirySerializer
    permission_classes = [permissions.IsAdminUser]
    http_method_names = ["get", "patch", "delete", "head", "options"]


class AdminCustomerVideoReviewViewSet(viewsets.ModelViewSet):
    queryset = CustomerVideoReview.objects.all().select_related("product")
    serializer_class = CustomerVideoReviewSerializer
    permission_classes = [permissions.IsAdminUser]


@api_view(["POST"])
@permission_classes([permissions.IsAdminUser])
@parser_classes([MultiPartParser])
def admin_upload_video(request):
    """Upload a local MP4/WebM customer review video and extract an exact video-frame poster."""
    file_obj = request.FILES.get("file")
    if not file_obj:
        return Response({"detail": "No video file provided."}, status=status.HTTP_400_BAD_REQUEST)

    ext = file_obj.name.rsplit(".", 1)[-1].lower() if "." in file_obj.name else "mp4"
    if ext not in ("mp4", "webm", "mov"):
        return Response(
            {"detail": "Only MP4, WebM, or MOV video files are supported."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    uid = uuid.uuid4().hex[:10]
    filename = f"review_videos/{uid}.{ext}"
    saved_path = default_storage.save(filename, file_obj)
    full_url = request.build_absolute_uri(f"{settings.MEDIA_URL}{saved_path}")

    thumbnail_url = ""
    try:
        import subprocess
        import imageio_ffmpeg

        media_file = settings.MEDIA_ROOT / saved_path
        poster_rel = f"review_videos/{uid}.jpg"
        poster_path = settings.MEDIA_ROOT / poster_rel
        exe = imageio_ffmpeg.get_ffmpeg_exe()
        subprocess.run(
            [exe, "-y", "-ss", "0.5", "-i", str(media_file), "-frames:v", "1", "-q:v", "2", str(poster_path)],
            capture_output=True,
            check=True,
            timeout=15,
        )
        if poster_path.exists():
            thumbnail_url = request.build_absolute_uri(f"{settings.MEDIA_URL}{poster_rel}")
    except Exception:
        thumbnail_url = ""

    return Response(
        {"url": full_url, "thumbnail_url": thumbnail_url, "path": saved_path},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
def ai_chat(request):
    """Storefront AI shopping concierge backed by live Kairali Sweets catalog."""
    from .ai_assistant import generate_ai_chat_response

    message = str(request.data.get("message", "")).strip()
    if not message:
        return Response(
            {"detail": "Please enter a question or message."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    history = request.data.get("history", [])
    try:
        cart_total = float(request.data.get("cart_total") or 0)
    except (TypeError, ValueError):
        cart_total = 0.0

    payload = generate_ai_chat_response(message, history=history, cart_total=cart_total)
    return Response(payload, status=status.HTTP_200_OK)


@api_view(["GET"])
def india_states(request):
    """Return all Indian states & union territories via country_state_city (India only)."""
    from country_state_city import State

    states = sorted(
        State.get_states_of_country("IN"),
        key=lambda s: s.name.lower(),
    )
    return Response(
        [{"name": s.name, "iso_code": s.iso_code} for s in states],
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
def india_districts(request):
    """Return districts/cities for a given Indian state code or state name."""
    from country_state_city import City, State

    state_param = str(request.query_params.get("state", "")).strip()
    if not state_param:
        return Response([], status=status.HTTP_200_OK)

    states = State.get_states_of_country("IN")
    state_code = None
    lower_param = state_param.lower()
    for s in states:
        if s.iso_code.lower() == lower_param or s.name.lower() == lower_param:
            state_code = s.iso_code
            break

    if not state_code:
        return Response([], status=status.HTTP_200_OK)

    seen = set()
    districts = []
    for c in sorted(City.get_cities_of_state("IN", state_code), key=lambda item: item.name.lower()):
        if c.name not in seen:
            seen.add(c.name)
            districts.append({"name": c.name})
    return Response(districts, status=status.HTTP_200_OK)
