"""DRF Serializers for Kairali Sweets API."""

from decimal import Decimal
import uuid

from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import serializers

from .models import (
    Category,
    CorporateInquiry,
    Coupon,
    CustomerVideoReview,
    NewsletterSubscriber,
    Order,
    OrderItem,
    Product,
    Review,
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "is_staff"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    otp_code = serializers.CharField(write_only=True, max_length=6)
    username = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "first_name", "last_name", "otp_code"]

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def create(self, validated_data):
        validated_data.pop("otp_code", None)
        email = validated_data["email"]
        raw_username = (validated_data.get("username") or "").strip()
        if not raw_username:
            base = email.split("@")[0][:24] or "kairali_user"
            candidate = base
            idx = 1
            while User.objects.filter(username__iexact=candidate).exists():
                candidate = f"{base}{idx}"
                idx += 1
            raw_username = candidate
        elif User.objects.filter(username__iexact=raw_username).exists():
            raise serializers.ValidationError({"username": "This username is already taken."})

        return User.objects.create_user(
            username=raw_username,
            email=email,
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
            is_staff=False,
            is_superuser=False,
        )


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source="products.count", read_only=True)

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "tagline",
            "description",
            "image_url",
            "display_order",
            "is_active",
            "seo_title",
            "seo_description",
            "product_count",
        ]


class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = [
            "id",
            "product",
            "author_name",
            "city",
            "rating",
            "title",
            "comment",
            "is_featured",
            "created_at",
        ]
        read_only_fields = ["id", "product", "is_featured", "created_at"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "category",
            "category_name",
            "category_slug",
            "title",
            "slug",
            "subtitle",
            "description",
            "price",
            "compare_at_price",
            "discount_percent",
            "weight_label",
            "variants",
            "badge",
            "ingredients",
            "shelf_life",
            "allergens",
            "highlights",
            "image_url",
            "gallery_urls",
            "stock",
            "is_bestseller",
            "is_trending",
            "is_festive",
            "is_deal",
            "is_active",
            "rating",
            "review_count",
            "seo_title",
            "seo_description",
            "seo_keywords",
            "created_at",
        ]


class ProductDetailSerializer(ProductSerializer):
    reviews = ReviewSerializer(many=True, read_only=True)
    related_products = serializers.SerializerMethodField()

    class Meta(ProductSerializer.Meta):
        fields = ProductSerializer.Meta.fields + ["reviews", "related_products"]

    def get_related_products(self, obj):
        related = (
            Product.objects.filter(category=obj.category, is_active=True)
            .exclude(id=obj.id)[:4]
        )
        return ProductSerializer(related, many=True).data


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product",
            "product_title",
            "variant_label",
            "unit_price",
            "quantity",
            "line_total",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "customer_name",
            "customer_email",
            "customer_phone",
            "shipping_address",
            "city",
            "state",
            "pincode",
            "gift_note",
            "subtotal",
            "shipping_fee",
            "discount_amount",
            "total_amount",
            "coupon_code",
            "status",
            "payment_method",
            "payment_status",
            "razorpay_order_id",
            "razorpay_payment_id",
            "items",
            "created_at",
            "updated_at",
        ]


class CreateOrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    variant_label = serializers.CharField(max_length=60, required=False, allow_blank=True)
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class CreateOrderSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=120)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=20)
    shipping_address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100, default="Kerala")
    pincode = serializers.CharField(max_length=12)
    gift_note = serializers.CharField(required=False, allow_blank=True, default="")
    payment_method = serializers.ChoiceField(
        choices=["RAZORPAY_DUMMY", "COD"], default="RAZORPAY_DUMMY"
    )
    coupon_code = serializers.CharField(required=False, allow_blank=True, default="")
    items = CreateOrderItemInputSerializer(many=True)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("At least one item is required.")
        return value

    def create(self, validated_data):
        items_data = validated_data.pop("items")
        coupon_code = validated_data.pop("coupon_code", "").strip().upper()
        request = self.context.get("request")
        user = request.user if request and request.user.is_authenticated else None

        with transaction.atomic():
            subtotal = Decimal("0.00")
            resolved_items = []

            for item in items_data:
                product = Product.objects.select_for_update().get(
                    id=item["product_id"], is_active=True
                )
                qty = item["quantity"]
                variant_label = item.get("variant_label") or product.weight_label

                unit_price = product.price
                for v in product.variants or []:
                    if v.get("label") == variant_label and v.get("price") is not None:
                        unit_price = Decimal(str(v["price"]))
                        break

                line_total = unit_price * qty
                subtotal += line_total
                resolved_items.append(
                    {
                        "product": product,
                        "product_title": product.title,
                        "variant_label": variant_label,
                        "unit_price": unit_price,
                        "quantity": qty,
                        "line_total": line_total,
                    }
                )

            discount_amount = Decimal("0.00")
            applied_coupon = ""
            if coupon_code:
                coupon = Coupon.objects.filter(code=coupon_code, is_active=True).first()
                if coupon:
                    discount_amount = coupon.compute_discount(subtotal)
                    if discount_amount > 0:
                        applied_coupon = coupon.code

            shipping_fee = Decimal("0.00") if subtotal >= Decimal("799.00") else Decimal("69.00")
            total_amount = max(Decimal("0.00"), subtotal - discount_amount + shipping_fee)

            payment_method = validated_data.get("payment_method", "RAZORPAY_DUMMY")
            razorpay_order_id = (
                f"order_dummy_{uuid.uuid4().hex[:14]}"
                if payment_method == "RAZORPAY_DUMMY"
                else ""
            )
            initial_status = "CONFIRMED" if payment_method == "COD" else "PENDING"

            order = Order.objects.create(
                user=user,
                subtotal=subtotal,
                shipping_fee=shipping_fee,
                discount_amount=discount_amount,
                total_amount=total_amount,
                coupon_code=applied_coupon,
                status=initial_status,
                razorpay_order_id=razorpay_order_id,
                **validated_data,
            )

            for ri in resolved_items:
                OrderItem.objects.create(order=order, **ri)

        return order


class CouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = Coupon
        fields = [
            "id",
            "code",
            "description",
            "discount_type",
            "discount_value",
            "min_order_amount",
            "is_active",
            "created_at",
        ]


class CorporateInquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = CorporateInquiry
        fields = [
            "id",
            "name",
            "company_name",
            "email",
            "phone",
            "estimated_boxes",
            "occasion",
            "message",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class NewsletterSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["id", "email", "created_at"]


class CustomerVideoReviewSerializer(serializers.ModelSerializer):
    product_title = serializers.CharField(source="product.title", read_only=True)
    product_slug = serializers.CharField(source="product.slug", read_only=True)

    class Meta:
        model = CustomerVideoReview
        fields = [
            "id",
            "title",
            "customer_name",
            "city",
            "quote",
            "thumbnail_url",
            "video_url",
            "instagram_url",
            "product",
            "product_title",
            "product_slug",
            "rating",
            "display_order",
            "is_active",
            "created_at",
        ]
