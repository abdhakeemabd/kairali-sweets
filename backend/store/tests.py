"""API tests for Kairali Sweets store, Gmail OTP auth, dummy Razorpay checkout, and admin."""

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from store.models import EmailOTP, Order, Product

User = get_user_model()


class StorefrontAndOrderTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_kairali")

    def test_storefront_home_payload(self):
        res = self.client.get(reverse("storefront-home"))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(res.data["categories"]), 7)
        self.assertGreaterEqual(len(res.data["bestsellers"]), 4)

    def test_gmail_otp_registration_and_separated_logins(self):
        otp_res = self.client.post(
            reverse("auth-send-otp"),
            {"email": "lakshmi.nair@gmail.com", "purpose": "REGISTER"},
            format="json",
        )
        self.assertEqual(otp_res.status_code, status.HTTP_200_OK)
        otp_obj = EmailOTP.objects.get(email="lakshmi.nair@gmail.com", purpose="REGISTER")

        reg_res = self.client.post(
            reverse("auth-register"),
            {
                "email": "lakshmi.nair@gmail.com",
                "first_name": "Lakshmi",
                "last_name": "Nair",
                "password": "securepassword123",
                "otp_code": otp_obj.otp_code,
            },
            format="json",
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", reg_res.data)
        self.assertFalse(reg_res.data["user"]["is_staff"])

        # Admin cannot log in via customer login endpoint
        admin_on_customer = self.client.post(
            reverse("auth-customer-login"),
            {"identifier": "admin", "password": "kairali123"},
            format="json",
        )
        self.assertEqual(admin_on_customer.status_code, status.HTTP_403_FORBIDDEN)

        # Customer cannot log in via admin login endpoint
        cust_on_admin = self.client.post(
            reverse("auth-admin-login"),
            {"username": "lakshmi.nair@gmail.com", "password": "securepassword123"},
            format="json",
        )
        self.assertEqual(cust_on_admin.status_code, status.HTTP_403_FORBIDDEN)

    def test_coupon_validation_and_dummy_razorpay_checkout(self):
        product = Product.objects.get(slug="24-variety-premium-kozhikoden-halwa-box")

        coupon_res = self.client.post(
            reverse("validate-coupon"),
            {"code": "KAIRALI10", "subtotal": "1250.00"},
            format="json",
        )
        self.assertEqual(coupon_res.status_code, status.HTTP_200_OK)
        self.assertTrue(coupon_res.data["valid"])

        order_res = self.client.post(
            reverse("create-order"),
            {
                "customer_name": "Karthik Nair",
                "customer_email": "karthik@example.com",
                "customer_phone": "9895011223",
                "shipping_address": "MG Road, Ernakulam",
                "city": "Kochi",
                "state": "Kerala",
                "pincode": "682016",
                "payment_method": "RAZORPAY_DUMMY",
                "coupon_code": "KAIRALI10",
                "items": [
                    {
                        "product_id": product.id,
                        "variant_label": "24 Varieties Box",
                        "quantity": 1,
                    }
                ],
            },
            format="json",
        )
        self.assertEqual(order_res.status_code, status.HTTP_201_CREATED)
        order_num = order_res.data["order"]["order_number"]
        self.assertEqual(order_res.data["razorpay"]["mode"], "dummy")

        verify_res = self.client.post(
            reverse("verify-dummy-payment", kwargs={"order_number": order_num}),
            {"outcome": "success"},
            format="json",
        )
        self.assertEqual(verify_res.status_code, status.HTTP_200_OK)
        order = Order.objects.get(order_number=order_num)
        self.assertEqual(order.payment_status, "PAID")
        self.assertEqual(order.status, "CONFIRMED")

        cod_res = self.client.post(
            reverse("create-order"),
            {
                "customer_name": "Karthik Nair",
                "customer_email": "karthik@example.com",
                "customer_phone": "9895011223",
                "shipping_address": "MG Road, Ernakulam",
                "city": "Kochi",
                "state": "Kerala",
                "pincode": "682016",
                "payment_method": "COD",
                "items": [{"product_id": product.id, "variant_label": "24 Varieties Box", "quantity": 1}],
            },
            format="json",
        )
        self.assertEqual(cod_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_admin_stats_requires_staff(self):
        unauth = self.client.get(reverse("admin-stats"))
        self.assertEqual(unauth.status_code, status.HTTP_401_UNAUTHORIZED)

        login = self.client.post(
            reverse("auth-admin-login"),
            {"username": "admin", "password": "kairali123"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        token = login.data["access"]

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        stats = self.client.get(reverse("admin-stats"))
        self.assertEqual(stats.status_code, status.HTTP_200_OK)
        self.assertIn("total_revenue", stats.data["kpis"])

    def test_ai_chat_concierge_returns_grounded_products_and_coupons(self):
        prod_res = self.client.post(
            reverse("ai-chat"),
            {"message": "Show me pistachio kunafa and gift boxes under 1300"},
            format="json",
        )
        self.assertEqual(prod_res.status_code, status.HTTP_200_OK)
        self.assertTrue(len(prod_res.data["reply"]) > 10)
        self.assertGreaterEqual(len(prod_res.data["products"]), 1)

        coupon_res = self.client.post(
            reverse("ai-chat"),
            {"message": "What coupon codes do you have?"},
            format="json",
        )
        self.assertEqual(coupon_res.status_code, status.HTTP_200_OK)
        self.assertIn("KAIRALI10", coupon_res.data["reply"])
        self.assertEqual(len(coupon_res.data["products"]), 0)
        self.assertEqual(len(coupon_res.data["suggestions"]), 0)

    def test_india_states_and_districts_endpoints(self):
        states_res = self.client.get(reverse("india-states"))
        self.assertEqual(states_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(states_res.data), 36)
        self.assertTrue(any(s["name"] == "Kerala" and s["iso_code"] == "KL" for s in states_res.data))

        dist_res = self.client.get(reverse("india-districts"), {"state": "Kerala"})
        self.assertEqual(dist_res.status_code, status.HTTP_200_OK)
        names = [d["name"] for d in dist_res.data]
        self.assertIn("Kozhikode", names)
        self.assertIn("Ernakulam", names)

    def test_corporate_inquiry_stores_address_fields(self):
        res = self.client.post(
            reverse("corporate-inquiry"),
            {
                "name": "Meera Varma",
                "company_name": "Kochi Tech Park",
                "email": "meera@techpark.in",
                "phone": "9847011223",
                "estimated_boxes": 75,
                "occasion": "Annual Day",
                "address": "Suite 402, Sapphire Tower, Kakkanad",
                "city": "Ernakulam",
                "state": "Kerala",
                "pincode": "682030",
                "message": "Need custom sleeve printing",
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data["address"], "Suite 402, Sapphire Tower, Kakkanad")
        self.assertEqual(res.data["city"], "Ernakulam")
        self.assertEqual(res.data["state"], "Kerala")
        self.assertEqual(res.data["pincode"], "682030")

    def test_attract_and_repeat_purchase_coupons_validate(self):
        festive = self.client.post(
            reverse("validate-coupon"),
            {"code": "FESTIVE15", "subtotal": "1600.00"},
            format="json",
        )
        self.assertEqual(festive.status_code, status.HTTP_200_OK)
        self.assertEqual(festive.data["discount_amount"], "240.00")

        repeat = self.client.post(
            reverse("validate-coupon"),
            {"code": "AGAIN20", "subtotal": "1000.00"},
            format="json",
        )
        self.assertEqual(repeat.status_code, status.HTTP_200_OK)
        self.assertEqual(repeat.data["discount_amount"], "200.00")

    def test_review_requires_verified_purchase(self):
        product = Product.objects.get(slug="omani-black-halwa")

        blocked = self.client.post(
            reverse("product-review-create", kwargs={"slug": product.slug}),
            {
                "author_name": "Unverified Guest",
                "city": "Kochi",
                "rating": 5,
                "title": "Test",
                "comment": "Trying to review without buying",
            },
            format="json",
        )
        self.assertEqual(blocked.status_code, status.HTTP_403_FORBIDDEN)

        order_res = self.client.post(
            reverse("create-order"),
            {
                "customer_name": "Ananya Menon",
                "customer_email": "ananya@example.com",
                "customer_phone": "9847011111",
                "shipping_address": "Link Road, Kozhikode",
                "city": "Kozhikode",
                "state": "Kerala",
                "pincode": "673002",
                "payment_method": "RAZORPAY_DUMMY",
                "items": [
                    {
                        "product_id": product.id,
                        "variant_label": product.weight_label,
                        "quantity": 1,
                    }
                ],
            },
            format="json",
        )
        order_number = order_res.data["order"]["order_number"]
        self.client.post(
            reverse("verify-dummy-payment", kwargs={"order_number": order_number}),
            {"outcome": "success", "method": "upi"},
            format="json",
        )

        allowed = self.client.post(
            reverse("product-review-create", kwargs={"slug": product.slug}),
            {
                "author_name": "Ananya Menon",
                "city": "Kozhikode",
                "rating": 5,
                "title": "Fresh and rich",
                "comment": "Arrived fresh and glossy!",
                "order_number": order_number,
            },
            format="json",
        )
        self.assertEqual(allowed.status_code, status.HTTP_201_CREATED)
