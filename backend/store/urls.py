"""URL routing for Kairali Sweets store API."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

admin_router = DefaultRouter()
admin_router.register("categories", views.AdminCategoryViewSet, basename="admin-categories")
admin_router.register("products", views.AdminProductViewSet, basename="admin-products")
admin_router.register("orders", views.AdminOrderViewSet, basename="admin-orders")
admin_router.register("coupons", views.AdminCouponViewSet, basename="admin-coupons")
admin_router.register("inquiries", views.AdminCorporateInquiryViewSet, basename="admin-inquiries")
admin_router.register("video-reviews", views.AdminCustomerVideoReviewViewSet, basename="admin-video-reviews")

urlpatterns = [
    path("health/", views.health_check, name="health-check"),
    path("storefront/home/", views.storefront_home, name="storefront-home"),
    path("categories/", views.CategoryListView.as_view(), name="category-list"),
    path("products/", views.ProductListView.as_view(), name="product-list"),
    path("products/<slug:slug>/", views.ProductDetailView.as_view(), name="product-detail"),
    path("products/<slug:slug>/reviews/", views.create_product_review, name="product-review-create"),
    path("coupons/validate/", views.validate_coupon, name="validate-coupon"),
    path("orders/", views.create_order, name="create-order"),
    path(
        "orders/<str:order_number>/verify-payment/",
        views.verify_dummy_payment,
        name="verify-dummy-payment",
    ),
    path("orders/track/", views.track_order, name="track-order"),
    path("my-orders/", views.my_orders, name="my-orders"),
    path("corporate-inquiries/", views.create_corporate_inquiry, name="corporate-inquiry"),
    path("newsletter/", views.subscribe_newsletter, name="newsletter"),
    path("chat/", views.ai_chat, name="ai-chat"),
    path("locations/states/", views.india_states, name="india-states"),
    path("locations/districts/", views.india_districts, name="india-districts"),
    path("auth/send-otp/", views.send_email_otp, name="auth-send-otp"),
    path("auth/register/", views.RegisterView.as_view(), name="auth-register"),
    path("auth/customer-login/", views.customer_login, name="auth-customer-login"),
    path("auth/admin-login/", views.admin_login, name="auth-admin-login"),
    path("auth/login/", views.CustomTokenObtainPairView.as_view(), name="auth-login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", views.current_user, name="auth-me"),
    path("admin/stats/", views.admin_dashboard_stats, name="admin-stats"),
    path("admin/upload-video/", views.admin_upload_video, name="admin-upload-video"),
    path("admin/", include(admin_router.urls)),
]
