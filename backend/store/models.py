"""Models for Kairali Sweets artisanal mithai & halwa e-commerce store."""

from decimal import Decimal
import uuid

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    """Product collection or sweet category (e.g., Assorted Boxes, Regional Halwas)."""

    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    tagline = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    image_url = models.CharField(max_length=500, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    seo_title = models.CharField(max_length=160, blank=True)
    seo_description = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "name"]
        verbose_name_plural = "Categories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    """Artisanal Kerala sweet or Kozhikoden halwa SKU."""

    category = models.ForeignKey(
        Category, related_name="products", on_delete=models.PROTECT
    )
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    subtitle = models.CharField(max_length=240, blank=True)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    compare_at_price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True
    )
    weight_label = models.CharField(max_length=60, default="500g")
    variants = models.JSONField(
        default=list,
        blank=True,
        help_text='List of {"label": "500g", "price": 499, "compare_at_price": 649}',
    )
    badge = models.CharField(
        max_length=60,
        blank=True,
        help_text="e.g., Bestseller, New Launch, Zero Preservatives, Festive Special",
    )
    ingredients = models.TextField(blank=True)
    shelf_life = models.CharField(max_length=120, default="30 Days at room temperature")
    allergens = models.CharField(max_length=200, default="Contains Tree Nuts (Cashew/Pistachio)")
    highlights = models.JSONField(default=list, blank=True)
    image_url = models.CharField(max_length=500)
    gallery_urls = models.JSONField(default=list, blank=True)
    stock = models.PositiveIntegerField(default=50)
    is_bestseller = models.BooleanField(default=False)
    is_trending = models.BooleanField(default=False)
    is_festive = models.BooleanField(default=False)
    is_deal = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=Decimal("4.85"),
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    review_count = models.PositiveIntegerField(default=24)
    seo_title = models.CharField(max_length=160, blank=True)
    seo_description = models.CharField(max_length=320, blank=True)
    seo_keywords = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_bestseller", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    @property
    def discount_percent(self) -> int:
        if self.compare_at_price and self.compare_at_price > self.price:
            diff = self.compare_at_price - self.price
            return int(round((diff / self.compare_at_price) * 100))
        return 0

    def __str__(self):
        return self.title


class Review(models.Model):
    """Verified or storefront customer review for a product."""

    product = models.ForeignKey(
        Product, related_name="reviews", on_delete=models.CASCADE
    )
    author_name = models.CharField(max_length=100)
    city = models.CharField(max_length=80, blank=True)
    rating = models.PositiveSmallIntegerField(
        default=5, validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    title = models.CharField(max_length=160, blank=True)
    comment = models.TextField()
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.author_name} ({self.rating}★) - {self.product.title}"


class Coupon(models.Model):
    """Promotional discount code."""

    DISCOUNT_CHOICES = [
        ("PERCENT", "Percentage"),
        ("FLAT", "Flat INR"),
    ]

    code = models.CharField(max_length=40, unique=True)
    description = models.CharField(max_length=200, blank=True)
    discount_type = models.CharField(
        max_length=12, choices=DISCOUNT_CHOICES, default="PERCENT"
    )
    discount_value = models.DecimalField(max_digits=8, decimal_places=2)
    min_order_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        self.code = self.code.strip().upper()
        super().save(*args, **kwargs)

    def compute_discount(self, subtotal: Decimal) -> Decimal:
        if not self.is_active or subtotal < self.min_order_amount:
            return Decimal("0.00")
        if self.discount_type == "PERCENT":
            return (subtotal * self.discount_value / Decimal("100")).quantize(
                Decimal("0.01")
            )
        return min(self.discount_value, subtotal)

    def __str__(self):
        return self.code


class Order(models.Model):
    """Customer order with Razorpay online checkout state."""

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("CONFIRMED", "Confirmed"),
        ("PACKED", "Packed"),
        ("SHIPPED", "Shipped"),
        ("DELIVERED", "Delivered"),
        ("CANCELLED", "Cancelled"),
    ]
    PAYMENT_METHODS = [
        ("RAZORPAY_DUMMY", "Razorpay (Demo Mode)"),
    ]
    PAYMENT_STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("PAID", "Paid"),
        ("FAILED", "Failed"),
        ("REFUNDED", "Refunded"),
    ]

    order_number = models.CharField(max_length=32, unique=True, blank=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        related_name="orders",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    customer_name = models.CharField(max_length=120)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=20)
    shipping_address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, default="Kerala")
    pincode = models.CharField(max_length=12)
    gift_note = models.TextField(blank=True)

    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    shipping_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    discount_amount = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    coupon_code = models.CharField(max_length=40, blank=True)

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")
    payment_method = models.CharField(
        max_length=20, choices=PAYMENT_METHODS, default="RAZORPAY_DUMMY"
    )
    payment_status = models.CharField(
        max_length=20, choices=PAYMENT_STATUS_CHOICES, default="PENDING"
    )
    razorpay_order_id = models.CharField(max_length=120, blank=True)
    razorpay_payment_id = models.CharField(max_length=120, blank=True)
    razorpay_signature = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if not self.order_number:
            suffix = uuid.uuid4().hex[:6].upper()
            self.order_number = f"KS-2026-{suffix}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.order_number} - {self.customer_name}"


class OrderItem(models.Model):
    """Snapshot line item inside an order."""

    order = models.ForeignKey(Order, related_name="items", on_delete=models.CASCADE)
    product = models.ForeignKey(
        Product, related_name="order_items", null=True, on_delete=models.SET_NULL
    )
    product_title = models.CharField(max_length=200)
    variant_label = models.CharField(max_length=60, default="500g")
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField(default=1)
    line_total = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.product_title} x {self.quantity}"


class CorporateInquiry(models.Model):
    """Bulk corporate & wedding gifting inquiry from storefront."""

    STATUS_CHOICES = [
        ("NEW", "New"),
        ("CONTACTED", "Contacted"),
        ("QUOTED", "Quoted"),
        ("CLOSED", "Closed"),
    ]

    name = models.CharField(max_length=120)
    company_name = models.CharField(max_length=160, blank=True)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    estimated_boxes = models.PositiveIntegerField(default=50)
    occasion = models.CharField(max_length=120, default="Corporate Gifting")
    address = models.TextField(blank=True)
    city = models.CharField(max_length=120, blank=True)
    state = models.CharField(max_length=120, blank=True)
    pincode = models.CharField(max_length=12, blank=True)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="NEW")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Corporate Inquiries"

    def __str__(self):
        return f"{self.name} ({self.estimated_boxes} boxes)"


class NewsletterSubscriber(models.Model):
    """Email subscriber from storefront footer."""

    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.email


class EmailOTP(models.Model):
    """6-digit email verification OTP for customer registration & OTP login."""

    PURPOSE_CHOICES = [
        ("REGISTER", "Register"),
        ("LOGIN", "Login"),
    ]

    email = models.EmailField(db_index=True)
    otp_code = models.CharField(max_length=6)
    purpose = models.CharField(max_length=12, choices=PURPOSE_CHOICES, default="REGISTER")
    is_verified = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.email} ({self.purpose}) - {'Verified' if self.is_verified else 'Pending'}"


class CustomerVideoReview(models.Model):
    """Instagram Reel or MP4 customer video review showcased on storefront."""

    title = models.CharField(max_length=160)
    customer_name = models.CharField(max_length=100)
    city = models.CharField(max_length=80, default="Kozhikode")
    quote = models.TextField(blank=True)
    thumbnail_url = models.CharField(max_length=500)
    video_url = models.CharField(
        max_length=500,
        blank=True,
        help_text="Optional direct MP4 URL",
    )
    instagram_url = models.URLField(
        max_length=500,
        default="https://www.instagram.com/kairalisweets/",
        help_text="Instagram profile or specific /reel/ URL from @kairalisweets",
    )
    product = models.ForeignKey(
        Product, null=True, blank=True, on_delete=models.SET_NULL
    )
    rating = models.PositiveSmallIntegerField(
        default=5, validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "-created_at"]

    def __str__(self):
        return f"{self.customer_name} - {self.title}"
