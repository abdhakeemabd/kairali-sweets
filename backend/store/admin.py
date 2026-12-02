"""Django Admin configuration for Kairali Sweets."""

from django.contrib import admin

from .models import (
    Category,
    CorporateInquiry,
    Coupon,
    CustomerVideoReview,
    EmailOTP,
    NewsletterSubscriber,
    Order,
    OrderItem,
    Product,
    Review,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "display_order", "is_active")
    prepopulated_fields = {"slug": ("name",)}
    list_editable = ("display_order", "is_active")


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "category",
        "price",
        "compare_at_price",
        "stock",
        "is_bestseller",
        "is_trending",
        "is_festive",
        "is_active",
    )
    list_filter = ("category", "is_bestseller", "is_trending", "is_festive", "is_active")
    search_fields = ("title", "subtitle", "ingredients")
    prepopulated_fields = {"slug": ("title",)}


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product_title", "variant_label", "unit_price", "quantity", "line_total")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "order_number",
        "customer_name",
        "customer_phone",
        "total_amount",
        "payment_method",
        "payment_status",
        "status",
        "created_at",
    )
    list_filter = ("status", "payment_status", "payment_method")
    search_fields = ("order_number", "customer_name", "customer_phone", "customer_email")
    inlines = [OrderItemInline]


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("author_name", "product", "rating", "is_featured", "created_at")
    list_filter = ("rating", "is_featured")


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ("code", "discount_type", "discount_value", "min_order_amount", "is_active")


@admin.register(CorporateInquiry)
class CorporateInquiryAdmin(admin.ModelAdmin):
    list_display = ("name", "company_name", "estimated_boxes", "occasion", "status", "created_at")
    list_filter = ("status",)


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(admin.ModelAdmin):
    list_display = ("email", "created_at")


@admin.register(EmailOTP)
class EmailOTPAdmin(admin.ModelAdmin):
    list_display = ("email", "purpose", "is_verified", "expires_at", "created_at")
    list_filter = ("purpose", "is_verified")


@admin.register(CustomerVideoReview)
class CustomerVideoReviewAdmin(admin.ModelAdmin):
    list_display = ("title", "customer_name", "city", "rating", "display_order", "is_active")
    list_editable = ("display_order", "is_active")
