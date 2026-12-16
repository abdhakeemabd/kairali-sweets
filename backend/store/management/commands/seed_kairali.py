"""Management command to seed Kairali Sweets database with official products & assets."""

from decimal import Decimal
import json
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from store.models import (
    Category,
    CorporateInquiry,
    Coupon,
    CustomerVideoReview,
    Order,
    OrderItem,
    Product,
    Review,
)

User = get_user_model()
CATALOG_PATH = Path(__file__).resolve().parents[2] / "data" / "kairali_catalog.json"


class Command(BaseCommand):
    help = "Seed official categories, all 56 Kairali Sweets products, coupons, reviews, and admin user."

    def handle(self, *args, **options):
        admin_user, created = User.objects.get_or_create(
            username="admin",
            defaults={
                "email": "admin@kairalisweets.in",
                "first_name": "Kairali",
                "last_name": "Admin",
                "is_staff": True,
                "is_superuser": True,
            },
        )
        if created:
            admin_user.set_password("kairali123")
            admin_user.save()
            self.stdout.write(self.style.SUCCESS("Created admin user: admin / kairali123"))

        demo_user, u_created = User.objects.get_or_create(
            username="ananya",
            defaults={
                "email": "ananya@example.com",
                "first_name": "Ananya",
                "last_name": "Menon",
            },
        )
        if u_created:
            demo_user.set_password("kairali123")
            demo_user.save()

        catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
        categories_data = catalog["categories"]
        products_data = catalog["products"]

        cat_map = {}
        for c_data in categories_data:
            cat, _ = Category.objects.update_or_create(
                slug=c_data["slug"], defaults=c_data
            )
            cat_map[c_data["slug"]] = cat

        prod_map = {}
        real_slugs = []
        for p_item in products_data:
            real_slugs.append(p_item["slug"])
            p_defaults = {
                "category": cat_map[p_item["category_slug"]],
                "title": p_item["title"],
                "subtitle": p_item["subtitle"],
                "description": p_item["description"],
                "price": Decimal(str(p_item["price"])),
                "compare_at_price": (
                    Decimal(str(p_item["compare_at_price"]))
                    if p_item.get("compare_at_price")
                    else None
                ),
                "weight_label": p_item["weight_label"],
                "variants": p_item["variants"],
                "badge": p_item["badge"],
                "ingredients": p_item["ingredients"],
                "shelf_life": p_item["shelf_life"],
                "allergens": p_item["allergens"],
                "highlights": p_item["highlights"],
                "image_url": p_item["image_url"],
                "gallery_urls": p_item["gallery_urls"],
                "stock": p_item["stock"],
                "is_bestseller": p_item["is_bestseller"],
                "is_trending": p_item["is_trending"],
                "is_festive": p_item["is_festive"],
                "is_deal": p_item["is_deal"],
                "rating": Decimal(str(p_item["rating"])),
                "review_count": p_item["review_count"],
                "seo_title": p_item["seo_title"],
                "seo_description": p_item["seo_description"],
                "seo_keywords": p_item["seo_keywords"],
            }
            prod, _ = Product.objects.update_or_create(
                slug=p_item["slug"], defaults=p_defaults
            )
            prod_map[p_item["slug"]] = prod

        # Remove any old dummy products/categories no longer in official catalog
        Product.objects.exclude(slug__in=real_slugs).delete()
        Category.objects.exclude(slug__in=[c["slug"] for c in categories_data]).delete()

        coupons_data = [
            {
                "code": "KAIRALI10",
                "description": "10% off welcome offer on orders above ₹499",
                "discount_type": "PERCENT",
                "discount_value": Decimal("10.00"),
                "min_order_amount": Decimal("499.00"),
                "is_active": True,
            },
            {
                "code": "FESTIVE150",
                "description": "Flat ₹150 off on festive gifting orders above ₹999",
                "discount_type": "FLAT",
                "discount_value": Decimal("150.00"),
                "min_order_amount": Decimal("999.00"),
                "is_active": True,
            },
            {
                "code": "FESTIVE15",
                "description": "15% off on large celebration boxes above ₹1,499",
                "discount_type": "PERCENT",
                "discount_value": Decimal("15.00"),
                "min_order_amount": Decimal("1499.00"),
                "is_active": True,
            },
            {
                "code": "AGAIN20",
                "description": "20% off VIP repeat-customer reward on orders above ₹799",
                "discount_type": "PERCENT",
                "discount_value": Decimal("20.00"),
                "min_order_amount": Decimal("799.00"),
                "is_active": True,
            },
        ]
        for cp in coupons_data:
            Coupon.objects.update_or_create(code=cp["code"], defaults=cp)

        if Review.objects.count() == 0:
            reviews_seed = [
                (
                    prod_map["24-variety-premium-kozhikoden-halwa-box"],
                    "Chef Vikram Nair",
                    "Kochi",
                    5,
                    "Spot-on Kozhikode authenticity without the grease",
                    "All 24 Kozhikoden varieties tasted fresh and rich with zero oiliness on the fingers. Stunning presentation for gifting.",
                    True,
                ),
                (
                    prod_map["pistachio-kunafa-2"],
                    "Meera Krishnan",
                    "Bengaluru",
                    5,
                    "Showstopper dessert at our dinner party",
                    "The crunch of pistachio kunafa paired with soft Malabar halwa is unreal. Everyone asked where we ordered it from!",
                    True,
                ),
                (
                    prod_map["omani-black-halwa"],
                    "Arjun Varma",
                    "Mumbai",
                    5,
                    "Rich caramelised depth just like Calicut's best",
                    "Generous cashews, velvety bite, and arrived neatly vacuum-sealed in Mumbai within 48 hours.",
                    True,
                ),
                (
                    prod_map["12-premium-varieties-of-authentic-kozhikoden-halwa"],
                    "Roshni Mathew",
                    "Chennai",
                    5,
                    "Ordered 60 assorted boxes for our team",
                    "Every single flavour from tender coconut to dry fruit halwa was fresh and well balanced. Zero preservatives was a huge plus.",
                    True,
                ),
            ]
            for prod, name, city, rating, title, comment, feat in reviews_seed:
                Review.objects.create(
                    product=prod,
                    author_name=name,
                    city=city,
                    rating=rating,
                    title=title,
                    comment=comment,
                    is_featured=feat,
                )

        if Order.objects.count() == 0:
            sample_order = Order.objects.create(
                order_number="KS-2026-DEMO01",
                user=demo_user,
                customer_name="Ananya Menon",
                customer_email="ananya@example.com",
                customer_phone="9876543210",
                shipping_address="14/2B Panampilly Nagar, Near Central Park",
                city="Kochi",
                state="Kerala",
                pincode="682036",
                gift_note="Happy Vishu & warm wishes from Kochi!",
                subtotal=Decimal("1595.00"),
                shipping_fee=Decimal("0.00"),
                discount_amount=Decimal("150.00"),
                total_amount=Decimal("1445.00"),
                coupon_code="FESTIVE150",
                status="SHIPPED",
                payment_method="RAZORPAY_DUMMY",
                payment_status="PAID",
                razorpay_order_id="order_dummy_demo9901",
                razorpay_payment_id="pay_dummy_demo8801",
                razorpay_signature="sig_dummy_verified",
            )
            OrderItem.objects.create(
                order=sample_order,
                product=prod_map["24-variety-premium-kozhikoden-halwa-box"],
                product_title="24 Variety Premium Kozhikoden Halwa Box",
                variant_label="24 Varieties Box",
                unit_price=Decimal("1250.00"),
                quantity=1,
                line_total=Decimal("1250.00"),
            )
            OrderItem.objects.create(
                order=sample_order,
                product=prod_map["pistachio-kunafa-2"],
                product_title="Pistachio kunafa",
                variant_label="500g",
                unit_price=Decimal("345.00"),
                quantity=1,
                line_total=Decimal("345.00"),
            )

        if CorporateInquiry.objects.count() == 0:
            CorporateInquiry.objects.create(
                name="Siddharth Pillai",
                company_name="Malabar Tech Labs",
                email="siddharth@malabartech.in",
                phone="9847012345",
                estimated_boxes=150,
                occasion="Annual Onam & Diwali Gifting",
                message="Looking for custom sleeve branding with 24-variety Kozhikoden halwa boxes delivered to Kochi & Bengaluru offices.",
                status="NEW",
            )

        videos_seed = [
            {
                "title": "Kairali Sweets Reel #1",
                "customer_name": "Kairali Customer Review #1",
                "city": "Kozhikode",
                "quote": "",
                "thumbnail_url": "",
                "video_url": "",
                "instagram_url": "https://www.instagram.com/p/C-Ce0Xmpsst/",
                "product": prod_map["24-variety-premium-kozhikoden-halwa-box"],
                "rating": 5,
                "display_order": 1,
            },
            {
                "title": "Kairali Sweets Reel #2",
                "customer_name": "Kairali Customer Review #2",
                "city": "Kerala",
                "quote": "",
                "thumbnail_url": "",
                "video_url": "",
                "instagram_url": "https://www.instagram.com/p/DP5p3E8k7St/",
                "product": prod_map["pistachio-kunafa-2"],
                "rating": 5,
                "display_order": 2,
            },
            {
                "title": "Kairali Sweets Reel #3",
                "customer_name": "Kairali Customer Review #3",
                "city": "Kochi",
                "quote": "",
                "thumbnail_url": "",
                "video_url": "",
                "instagram_url": "https://www.instagram.com/p/DRju04BDGya/",
                "product": prod_map["omani-black-halwa"],
                "rating": 5,
                "display_order": 3,
            },
            {
                "title": "Kairali Sweets Reel #4",
                "customer_name": "Kairali Customer Review #4",
                "city": "Bengaluru",
                "quote": "",
                "thumbnail_url": "",
                "video_url": "",
                "instagram_url": "https://www.instagram.com/p/DI_UFU0zNb7/",
                "product": prod_map["tender-coconut-halwa"],
                "rating": 5,
                "display_order": 4,
            },
            {
                "title": "Kairali Sweets Reel #5",
                "customer_name": "Kairali Customer Review #5",
                "city": "Chennai",
                "quote": "",
                "thumbnail_url": "",
                "video_url": "",
                "instagram_url": "https://www.instagram.com/p/DFUaySjv9Gp/",
                "product": prod_map["12-premium-varieties-of-authentic-kozhikoden-halwa"],
                "rating": 5,
                "display_order": 5,
            },
            {
                "title": "Kairali Sweets Reel #6",
                "customer_name": "Kairali Customer Review #6",
                "city": "Kozhikode",
                "quote": "",
                "thumbnail_url": "",
                "video_url": "",
                "instagram_url": "https://www.instagram.com/p/DDV-ElUPZdk/",
                "product": prod_map["6-varieties-of-delicious-calicut-halwa"],
                "rating": 5,
                "display_order": 6,
            },
        ]
        for v in videos_seed:
            CustomerVideoReview.objects.update_or_create(
                display_order=v["display_order"],
                defaults=v,
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {Category.objects.count()} categories, {Product.objects.count()} products, {Coupon.objects.count()} coupons."
            )
        )
