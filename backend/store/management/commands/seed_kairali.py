"""Management command to seed Kairali Sweets database with authentic products & demo data."""

from decimal import Decimal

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


class Command(BaseCommand):
    help = "Seed initial categories, artisanal Kairali sweets, coupons, reviews, and admin user."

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

        categories_data = [
            {
                "name": "Assorted Boxes",
                "slug": "assorted-boxes",
                "tagline": "Curated multi-flavor Kozhikoden tasting boxes",
                "description": "Luxury rigid gift boxes holding 6 to 24 artisanal Kozhikoden halwa squares — zero maida, zero preservatives.",
                "image_url": "/images/assorted-box-24.jpg",
                "display_order": 1,
                "seo_title": "Assorted Kozhikoden Halwa Gift Boxes | Kairali Sweets",
                "seo_description": "Buy 6, 12, and 24-piece assorted Kerala halwa gift boxes crafted in pure coconut oil and brass urulis.",
            },
            {
                "name": "Regional Halwas",
                "slug": "regional-halwas",
                "tagline": "Heritage Mittai Theruvu recipes since 1968",
                "description": "Authentic Kozhikoden Black Jaggery, Karutha Halwa, and Tirunelveli classics slow-cooked in brass urulis.",
                "image_url": "/images/kozhikoden-black-halwa.jpg",
                "display_order": 2,
                "seo_title": "Traditional Regional Kerala Halwas | Kairali Sweets",
                "seo_description": "Order authentic Kozhikoden black halwa and traditional Kerala jaggery halwas online with pan-India delivery.",
            },
            {
                "name": "Fruit Halwas",
                "slug": "fruit-halwas",
                "tagline": "Real tropical fruit pulp & tender coconut",
                "description": "Vibrant tropical halwas infused with Alphonso mango, Kerala jackfruit, and fresh tender coconut water.",
                "image_url": "/images/mango-jackfruit-halwa.jpg",
                "display_order": 3,
                "seo_title": "Natural Fruit Halwas — Tender Coconut & Mango | Kairali Sweets",
                "seo_description": "Explore fresh fruit-infused Kerala halwas made with real mango, jackfruit, and tender coconut.",
            },
            {
                "name": "Dry Fruit Halwas",
                "slug": "dry-fruit-halwas",
                "tagline": "Loaded with roasted cashews, pistachios & saffron",
                "description": "Gourmet nut-rich halwas including our viral Pistachio Kunafa Halwa and Shahi Honey Cashew editions.",
                "image_url": "/images/pistachio-kunafa-halwa.jpg",
                "display_order": 4,
                "seo_title": "Premium Dry Fruit & Pistachio Kunafa Halwa | Kairali Sweets",
                "seo_description": "Shop gourmet Pistachio Kunafa Halwa, Roasted Cashew Halwa, and dry-fruit mithai boxes.",
            },
            {
                "name": "Festive Editions",
                "slug": "festive-editions",
                "tagline": "Onam, Vishu, Diwali & Wedding hampers",
                "description": "Heirloom keepsake hampers designed for corporate gifting, weddings, and family celebrations.",
                "image_url": "/images/corporate-festive-hamper.jpg",
                "display_order": 5,
                "seo_title": "Festive & Corporate Mithai Gift Hampers | Kairali Sweets",
                "seo_description": "Luxury Kerala sweet hampers for Diwali, Onam, Christmas, and corporate gifting.",
            },
            {
                "name": "Unbeatable Deals",
                "slug": "unbeatable-deals",
                "tagline": "Value combos & tasting bundles",
                "description": "Best-value family packs and combo boxes with up to 35% festive savings.",
                "image_url": "/images/tender-coconut-halwa.jpg",
                "display_order": 6,
                "seo_title": "Best Value Halwa Combos & Offers | Kairali Sweets",
                "seo_description": "Save up to 35% on Kairali Sweets family packs and curated halwa combo boxes.",
            },
            {
                "name": "Snacks Items",
                "slug": "snacks-items",
                "tagline": "Crispy Nendran banana chips & Sharkara Upperi",
                "description": "Authentic Kerala tea-time savories fried fresh in 100% pure cold-pressed coconut oil.",
                "image_url": "/images/kerala-brass-uruli.jpg",
                "display_order": 7,
                "seo_title": "Authentic Kerala Banana Chips & Snacks | Kairali Sweets",
                "seo_description": "Order pure coconut-oil fried Kerala Nendran banana chips and Sharkara Upperi online.",
            },
        ]

        cat_map = {}
        for c_data in categories_data:
            cat, _ = Category.objects.update_or_create(slug=c_data["slug"], defaults=c_data)
            cat_map[c_data["slug"]] = cat

        products_data = [
            {
                "category": cat_map["assorted-boxes"],
                "title": "24 Royal Varieties of Kozhikoden Halwa Box",
                "slug": "24-royal-varieties-kozhikoden-halwa",
                "subtitle": "Signature Grand Tasting Box • 24 Handcrafted Flavors",
                "description": (
                    "Our flagship collector's box inspired by Kozhikode's historic Sweet Meat Street. "
                    "Features 24 distinct artisanal flavors — from Black Jaggery and Tender Coconut to "
                    "Alphonso Mango, Pistachio Kunafa, Fig & Honey, and Cardamom Ghee — individually nestled "
                    "in gold-foil compartments with zero maida, zero palm oil, and zero artificial preservatives."
                ),
                "price": Decimal("999.00"),
                "compare_at_price": Decimal("1499.00"),
                "weight_label": "960g (24 Pcs)",
                "variants": [
                    {"label": "480g (12 Pcs)", "price": 549, "compare_at_price": 799},
                    {"label": "960g (24 Pcs)", "price": 999, "compare_at_price": 1499},
                    {"label": "1.9kg (Twin Grand Box)", "price": 1849, "compare_at_price": 2799},
                ],
                "badge": "Bestseller",
                "ingredients": "Cold-pressed Coconut Oil, Pure Cow Ghee, Unrefined Palm Jaggery, Real Fruit Pulps, Roasted Malabar Cashews, Iranian Pistachios, Cardamom, Saffron.",
                "shelf_life": "30 Days at room temperature (No refrigeration needed)",
                "allergens": "Contains Tree Nuts (Cashew, Almond, Pistachio). 100% Vegetarian & Gluten-Free.",
                "highlights": [
                    "24 signature flavors in 1 luxury gift box",
                    "Zero Maida • Zero Palm Oil • Zero Preservatives",
                    "Slow-cooked in traditional brass urulis",
                ],
                "image_url": "/images/assorted-box-24.jpg",
                "gallery_urls": [
                    "/images/assorted-box-24.jpg",
                    "/images/hero-halwa-box.jpg",
                    "/images/kerala-brass-uruli.jpg",
                ],
                "stock": 85,
                "is_bestseller": True,
                "is_trending": True,
                "is_festive": True,
                "is_deal": True,
                "rating": Decimal("4.94"),
                "review_count": 312,
                "seo_title": "24 Varieties Kozhikoden Halwa Gift Box | Buy Online - Kairali Sweets",
                "seo_description": "Order Kairali Sweets' iconic 24-variety Kozhikoden Halwa gift box. 100% pure coconut oil & jaggery, zero maida, pan-India express shipping.",
                "seo_keywords": "kozhikoden halwa box, 24 varieties halwa, kairali sweets, kerala mithai gift",
            },
            {
                "category": cat_map["regional-halwas"],
                "title": "Heritage Kozhikoden Black Jaggery Halwa",
                "slug": "kozhikoden-black-jaggery-halwa",
                "subtitle": "Slow-cooked 6 hours in pure coconut oil & palm jaggery",
                "description": (
                    "The timeless pride of Malabar. Crafted using single-origin Karupatti (palm jaggery), "
                    "cold-pressed Kerala coconut oil, and crunchy whole-roasted Kollam cashews. "
                    "Rich, velvety, non-greasy, and deeply aromatic with freshly pounded green cardamom."
                ),
                "price": Decimal("399.00"),
                "compare_at_price": Decimal("520.00"),
                "weight_label": "500g",
                "variants": [
                    {"label": "250g", "price": 229, "compare_at_price": 299},
                    {"label": "500g", "price": 399, "compare_at_price": 520},
                    {"label": "1kg Family Pack", "price": 749, "compare_at_price": 999},
                ],
                "badge": "Heritage Classic",
                "ingredients": "Unrefined Palm Jaggery (Karupatti), Cold-pressed Coconut Oil, Roasted Cashews, Arrowroot Starch, Green Cardamom.",
                "shelf_life": "45 Days at room temperature",
                "allergens": "Contains Cashews. Naturally Vegan & Gluten-Free.",
                "highlights": [
                    "Made with organic Malabar palm jaggery",
                    "No refined sugar, no maida, no artificial color",
                    "Non-greasy melt-in-mouth gloss",
                ],
                "image_url": "/images/kozhikoden-black-halwa.jpg",
                "gallery_urls": [
                    "/images/kozhikoden-black-halwa.jpg",
                    "/images/kerala-brass-uruli.jpg",
                ],
                "stock": 120,
                "is_bestseller": True,
                "is_trending": False,
                "is_festive": False,
                "is_deal": False,
                "rating": Decimal("4.91"),
                "review_count": 198,
                "seo_title": "Authentic Kozhikoden Black Jaggery Halwa | Kairali Sweets",
                "seo_description": "Buy authentic Kozhikoden Karutha Halwa made with palm jaggery and pure coconut oil.",
                "seo_keywords": "kozhikoden black halwa, karutha halwa, calicut halwa online",
            },
            {
                "category": cat_map["dry-fruit-halwas"],
                "title": "Pistachio Kunafa Artisanal Halwa",
                "slug": "pistachio-kunafa-artisanal-halwa",
                "subtitle": "Viral Malabar-meets-Middle-East Crunch Edition",
                "description": (
                    "Inspired by the centuries-old Arab spice trade links with Kozhikode, this showstopper "
                    "pairs golden toasted kataifi pastry strands and roasted Iranian pistachio praline "
                    "inside silky slow-cooked artisanal halwa."
                ),
                "price": Decimal("649.00"),
                "compare_at_price": Decimal("849.00"),
                "weight_label": "400g",
                "variants": [
                    {"label": "200g Tasting Bar", "price": 349, "compare_at_price": 449},
                    {"label": "400g Signature Box", "price": 649, "compare_at_price": 849},
                    {"label": "800g Celebration Pack", "price": 1199, "compare_at_price": 1599},
                ],
                "badge": "Trending Viral",
                "ingredients": "Iranian Pistachios, Toasted Kataifi Pastry, Pure Cow Ghee, Condensed Milk Solids, Cane Sugar, Cardamom.",
                "shelf_life": "21 Days in cool dry place",
                "allergens": "Contains Pistachios, Dairy & Wheat (Kataifi).",
                "highlights": [
                    "Crunchy golden kataifi & creamy pistachio heart",
                    "Small-batch handcrafted weekly",
                    "Luxury gift-ready rigid sleeve",
                ],
                "image_url": "/images/pistachio-kunafa-halwa.jpg",
                "gallery_urls": [
                    "/images/pistachio-kunafa-halwa.jpg",
                    "/images/hero-halwa-box.jpg",
                ],
                "stock": 42,
                "is_bestseller": True,
                "is_trending": True,
                "is_festive": True,
                "is_deal": False,
                "rating": Decimal("4.96"),
                "review_count": 146,
                "seo_title": "Pistachio Kunafa Halwa | Gourmet Fusion Mithai - Kairali Sweets",
                "seo_description": "Experience the viral Pistachio Kunafa Halwa crafted with toasted kataifi and roasted Iranian pistachios.",
                "seo_keywords": "pistachio kunafa halwa, kunafa sweet kerala, fusion halwa",
            },
            {
                "category": cat_map["fruit-halwas"],
                "title": "Malabar Tender Coconut Halwa",
                "slug": "malabar-tender-coconut-halwa",
                "subtitle": "Made with fresh Elaneer pulp & toasted coconut ribbons",
                "description": (
                    "Delicately sweet, cloud-soft, and refreshing. Prepared every morning using fresh "
                    "Pollachi & Kozhikode tender coconut meat, natural coconut water, and pure ghee, "
                    "topped with lightly toasted coconut flakes and crushed green pistachios."
                ),
                "price": Decimal("449.00"),
                "compare_at_price": Decimal("599.00"),
                "weight_label": "500g",
                "variants": [
                    {"label": "250g", "price": 249, "compare_at_price": 329},
                    {"label": "500g", "price": 449, "compare_at_price": 599},
                    {"label": "1kg", "price": 849, "compare_at_price": 1099},
                ],
                "badge": "Customer Favorite",
                "ingredients": "Fresh Tender Coconut Pulp & Water, Pure Cow Ghee, Raw Cane Sugar, Arrowroot, Pistachio Garnish.",
                "shelf_life": "25 Days at room temperature",
                "allergens": "Contains Dairy (Ghee) & Pistachio garnish.",
                "highlights": [
                    "Real tender coconut chunks in every bite",
                    "Zero artificial essence or preservatives",
                    "Light, clean, modern sweetness",
                ],
                "image_url": "/images/tender-coconut-halwa.jpg",
                "gallery_urls": ["/images/tender-coconut-halwa.jpg"],
                "stock": 74,
                "is_bestseller": True,
                "is_trending": True,
                "is_festive": False,
                "is_deal": True,
                "rating": Decimal("4.89"),
                "review_count": 175,
                "seo_title": "Tender Coconut Halwa (Elaneer Halwa) | Kairali Sweets",
                "seo_description": "Buy fresh Tender Coconut Halwa crafted from real Elaneer pulp and pure cow ghee.",
                "seo_keywords": "tender coconut halwa, elaneer halwa, kerala coconut sweet",
            },
            {
                "category": cat_map["fruit-halwas"],
                "title": "Alphonso Mango & Jackfruit Duo Box",
                "slug": "alphonso-mango-jackfruit-duo",
                "subtitle": "Sun-ripened Ratnagiri Mango + Wayanad Chakka Halwa",
                "description": (
                    "A vibrant celebration of Kerala and Konkan orchards. Enjoy two 250g trays pairing "
                    "velvety saffron-kissed Alphonso Mango Halwa with earthy caramelised Chakka Varatti "
                    "(Wayanad Jackfruit) Halwa."
                ),
                "price": Decimal("489.00"),
                "compare_at_price": Decimal("650.00"),
                "weight_label": "500g Combo",
                "variants": [
                    {"label": "500g Combo", "price": 489, "compare_at_price": 650},
                    {"label": "1kg Combo", "price": 899, "compare_at_price": 1199},
                ],
                "badge": "25% Off",
                "ingredients": "Alphonso Mango Pulp, Ripe Wayanad Jackfruit, Palm Jaggery, Pure Coconut Oil, Kashmiri Saffron.",
                "shelf_life": "30 Days at room temperature",
                "allergens": "Prepared in a facility handling tree nuts.",
                "highlights": [
                    "100% real fruit pulp — zero synthetic flavors",
                    "Two nostalgic tropical flavors in one pack",
                    "Rich in natural fruit aroma & saffron",
                ],
                "image_url": "/images/mango-jackfruit-halwa.jpg",
                "gallery_urls": ["/images/mango-jackfruit-halwa.jpg"],
                "stock": 60,
                "is_bestseller": False,
                "is_trending": True,
                "is_festive": False,
                "is_deal": True,
                "rating": Decimal("4.86"),
                "review_count": 88,
                "seo_title": "Alphonso Mango & Kerala Jackfruit Halwa Combo | Kairali Sweets",
                "seo_description": "Order natural Mango and Jackfruit Chakka Halwa made with real fruit pulp and palm jaggery.",
                "seo_keywords": "jackfruit halwa, chakka halwa, mango halwa kerala",
            },
            {
                "category": cat_map["festive-editions"],
                "title": "Kairali Royal Heritage Gifting Hamper",
                "slug": "kairali-royal-heritage-gifting-hamper",
                "subtitle": "Luxury Festive & Wedding Keepsake Box + Brass Bowl",
                "description": (
                    "Designed for unforgettable gifting. Includes our 12-Piece Assorted Kozhikoden Halwa "
                    "Edition, 250g Roasted Cashew Halwa, a pack of Pistachio Kunafa bites, and a custom "
                    "embossed greeting card inside a forest-green & gold keepsake hamper."
                ),
                "price": Decimal("1499.00"),
                "compare_at_price": Decimal("1999.00"),
                "weight_label": "1.2kg Hamper",
                "variants": [
                    {"label": "Classic Hamper (900g)", "price": 1199, "compare_at_price": 1599},
                    {"label": "Royal Hamper (1.2kg)", "price": 1499, "compare_at_price": 1999},
                ],
                "badge": "Festive Edition",
                "ingredients": "Assorted Halwa Cubes, Roasted Cashews, Iranian Pistachios, Pure Ghee, Coconut Oil, Jaggery.",
                "shelf_life": "30 Days at room temperature",
                "allergens": "Contains Tree Nuts, Dairy & Wheat.",
                "highlights": [
                    "Includes complimentary custom gift message",
                    "Ready for Onam, Diwali, Eid & Weddings",
                    "Tamper-proof cushioned pan-India packaging",
                ],
                "image_url": "/images/corporate-festive-hamper.jpg",
                "gallery_urls": [
                    "/images/corporate-festive-hamper.jpg",
                    "/images/hero-halwa-box.jpg",
                ],
                "stock": 35,
                "is_bestseller": True,
                "is_trending": False,
                "is_festive": True,
                "is_deal": False,
                "rating": Decimal("4.95"),
                "review_count": 112,
                "seo_title": "Royal Kerala Mithai Festive Gifting Hamper | Kairali Sweets",
                "seo_description": "Luxury Kerala sweet hamper for festivals, weddings, and corporate gifting across India.",
                "seo_keywords": "festive mithai hamper, kerala sweet gift box, diwali corporate gift",
            },
            {
                "category": cat_map["assorted-boxes"],
                "title": "6 Signature Flavors Tasting Box",
                "slug": "6-signature-flavors-tasting-box",
                "subtitle": "Black Jaggery, Tender Coconut, Mango, Cashew, Strawberry & Kiwi",
                "description": (
                    "New to Kairali Sweets? Start here. Six generous bars of our most-loved artisanal "
                    "Kozhikoden halwas packed fresh on the day of dispatch."
                ),
                "price": Decimal("499.00"),
                "compare_at_price": Decimal("699.00"),
                "weight_label": "600g (6 Bars)",
                "variants": [
                    {"label": "600g (6 Bars)", "price": 499, "compare_at_price": 699},
                    {"label": "1.2kg (12 Bars)", "price": 949, "compare_at_price": 1299},
                ],
                "badge": "29% Off",
                "ingredients": "Coconut Oil, Cane Sugar, Palm Jaggery, Real Fruit Extracts, Roasted Cashews, Cardamom.",
                "shelf_life": "30 Days at room temperature",
                "allergens": "Contains Cashews.",
                "highlights": [
                    "Ideal starter box for families & travel",
                    "Individually vacuum-wrapped for lasting freshness",
                    "Free delivery when paired with any snack pack",
                ],
                "image_url": "/images/hero-halwa-box.jpg",
                "gallery_urls": ["/images/hero-halwa-box.jpg", "/images/assorted-box-24.jpg"],
                "stock": 95,
                "is_bestseller": False,
                "is_trending": True,
                "is_festive": False,
                "is_deal": True,
                "rating": Decimal("4.87"),
                "review_count": 204,
                "seo_title": "6 Signature Kozhikoden Halwa Tasting Box | Kairali Sweets",
                "seo_description": "Try 6 bestselling Kerala halwa flavors in one curated tasting box from Kairali Sweets.",
                "seo_keywords": "6 varieties halwa box, kozhikode halwa tasting pack",
            },
            {
                "category": cat_map["unbeatable-deals"],
                "title": "Brass Uruli Family Feast Trio (1.5kg)",
                "slug": "brass-uruli-family-feast-trio",
                "subtitle": "Black Halwa + Tender Coconut + Mango Halwa Value Bundle",
                "description": (
                    "Stock up for family gatherings and save big. Three full 500g boxes of our "
                    "purest heritage recipes slow-cooked in brass urulis."
                ),
                "price": Decimal("1099.00"),
                "compare_at_price": Decimal("1599.00"),
                "weight_label": "1.5kg (3 x 500g)",
                "variants": [
                    {"label": "1.5kg Trio", "price": 1099, "compare_at_price": 1599},
                ],
                "badge": "Best Value • -31%",
                "ingredients": "Palm Jaggery, Tender Coconut, Alphonso Mango, Pure Coconut Oil, Cow Ghee, Cashews.",
                "shelf_life": "30 Days at room temperature",
                "allergens": "Contains Tree Nuts & Dairy.",
                "highlights": [
                    "Lowest price per kg across the store",
                    "Eligible for Free Express Pan-India Shipping",
                    "Fresh batch dispatched within 24 hours",
                ],
                "image_url": "/images/kerala-brass-uruli.jpg",
                "gallery_urls": ["/images/kerala-brass-uruli.jpg", "/images/kozhikoden-black-halwa.jpg"],
                "stock": 50,
                "is_bestseller": False,
                "is_trending": False,
                "is_festive": True,
                "is_deal": True,
                "rating": Decimal("4.92"),
                "review_count": 64,
                "seo_title": "Family Feast Halwa Trio Combo (1.5kg) | Kairali Sweets",
                "seo_description": "Save 31% on our 1.5kg Family Feast Trio with Kozhikoden Black, Tender Coconut, and Mango Halwa.",
                "seo_keywords": "halwa combo offer, kerala sweets value pack",
            },
            {
                "category": cat_map["snacks-items"],
                "title": "Malabar Pure Coconut-Oil Nendran Banana Chips",
                "slug": "malabar-nendran-banana-chips",
                "subtitle": "Wafer-thin Wayanad Nendran bananas • Zero palm oil",
                "description": (
                    "Hand-sliced raw Wayanad Nendran plantains kettle-fried in 100% pure cold-pressed "
                    "coconut oil with a whisper of turmeric and rock salt."
                ),
                "price": Decimal("249.00"),
                "compare_at_price": Decimal("320.00"),
                "weight_label": "400g",
                "variants": [
                    {"label": "200g", "price": 139, "compare_at_price": 175},
                    {"label": "400g", "price": 249, "compare_at_price": 320},
                    {"label": "800g Family Tin", "price": 469, "compare_at_price": 599},
                ],
                "badge": "Pure Coconut Oil",
                "ingredients": "Raw Wayanad Nendran Bananas, Cold-Pressed Coconut Oil, Turmeric, Rock Salt.",
                "shelf_life": "45 Days in airtight pouch",
                "allergens": "100% Vegan & Gluten-Free.",
                "highlights": [
                    "Fried in fresh single-use pure coconut oil",
                    "Zero palm oil, zero artificial flavoring",
                    "Nitrogen-flushed freshness seal",
                ],
                "image_url": "/images/kerala-brass-uruli.jpg",
                "gallery_urls": ["/images/kerala-brass-uruli.jpg"],
                "stock": 140,
                "is_bestseller": False,
                "is_trending": True,
                "is_festive": False,
                "is_deal": False,
                "rating": Decimal("4.90"),
                "review_count": 132,
                "seo_title": "Kerala Nendran Banana Chips in Pure Coconut Oil | Kairali Sweets",
                "seo_description": "Buy authentic crispy Kerala Nendran banana chips fried in pure coconut oil.",
                "seo_keywords": "kerala banana chips, nendran chips, coconut oil chips",
            },
            {
                "category": cat_map["snacks-items"],
                "title": "Traditional Sharkara Upperi (Jaggery Chips)",
                "slug": "traditional-sharkara-upperi",
                "subtitle": "Onam Sadya classic coated in spiced palm jaggery & dry ginger",
                "description": (
                    "Thick-cut Nendran banana crisps glazed in warm Marayoor jaggery syrup, "
                    "roasted cumin, cardamom, and dry ginger (chukku)."
                ),
                "price": Decimal("279.00"),
                "compare_at_price": Decimal("350.00"),
                "weight_label": "400g",
                "variants": [
                    {"label": "200g", "price": 159, "compare_at_price": 199},
                    {"label": "400g", "price": 279, "compare_at_price": 350},
                ],
                "badge": "Sadya Favorite",
                "ingredients": "Nendran Plantains, Marayoor Jaggery, Cold-Pressed Coconut Oil, Dry Ginger, Cardamom, Cumin.",
                "shelf_life": "40 Days at room temperature",
                "allergens": "100% Vegan & Gluten-Free.",
                "highlights": [
                    "Made with GI-tagged Marayoor jaggery",
                    "Spiced with authentic Kerala chukku & cardamom",
                    "Zero refined white sugar",
                ],
                "image_url": "/images/kozhikoden-black-halwa.jpg",
                "gallery_urls": ["/images/kozhikoden-black-halwa.jpg"],
                "stock": 90,
                "is_bestseller": False,
                "is_trending": False,
                "is_festive": True,
                "is_deal": False,
                "rating": Decimal("4.88"),
                "review_count": 78,
                "seo_title": "Sharkara Upperi Kerala Jaggery Banana Chips | Kairali Sweets",
                "seo_description": "Authentic Kerala Sharkara Upperi coated in Marayoor jaggery and dry ginger.",
                "seo_keywords": "sharkara upperi, jaggery banana chips, onam snacks",
            },
        ]

        prod_map = {}
        for p_data in products_data:
            prod, _ = Product.objects.update_or_create(slug=p_data["slug"], defaults=p_data)
            prod_map[p_data["slug"]] = prod

        coupons_data = [
            {
                "code": "KAIRALI10",
                "description": "10% off on your order above ₹499",
                "discount_type": "PERCENT",
                "discount_value": Decimal("10.00"),
                "min_order_amount": Decimal("499.00"),
                "is_active": True,
            },
            {
                "code": "FESTIVE150",
                "description": "Flat ₹150 off on luxury gifting orders above ₹999",
                "discount_type": "FLAT",
                "discount_value": Decimal("150.00"),
                "min_order_amount": Decimal("999.00"),
                "is_active": True,
            },
        ]
        for cp in coupons_data:
            Coupon.objects.update_or_create(code=cp["code"], defaults=cp)

        if Review.objects.count() == 0:
            reviews_seed = [
                (
                    prod_map["24-royal-varieties-kozhikoden-halwa"],
                    "Chef Vikram Nair",
                    "Kochi",
                    5,
                    "Spot-on Kozhikode authenticity without the grease",
                    "The balance of pure coconut oil and palm jaggery takes me straight back to SM Street. Zero oiliness on the fingers and stunning presentation.",
                    True,
                ),
                (
                    prod_map["pistachio-kunafa-artisanal-halwa"],
                    "Meera Krishnan",
                    "Bengaluru",
                    5,
                    "Showstopper dessert at our dinner party",
                    "That crunch of toasted kataifi inside soft pistachio halwa is unreal. Everyone asked where we ordered it from!",
                    True,
                ),
                (
                    prod_map["kozhikoden-black-jaggery-halwa"],
                    "Arjun Varma",
                    "Mumbai",
                    5,
                    "Just like my grandmother's Calicut kitchen",
                    "Rich karupatti depth, generous whole cashews, and arrived in Mumbai within 48 hours neatly sealed.",
                    True,
                ),
                (
                    prod_map["kairali-royal-heritage-gifting-hamper"],
                    "Roshni Mathew",
                    "Chennai",
                    5,
                    "Ordered 60 hampers for our tech team",
                    "The keepsake box quality feels genuinely five-star. Zero preservatives was a huge plus for our employees' families.",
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
                subtotal=Decimal("1648.00"),
                shipping_fee=Decimal("0.00"),
                discount_amount=Decimal("150.00"),
                total_amount=Decimal("1498.00"),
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
                product=prod_map["24-royal-varieties-kozhikoden-halwa"],
                product_title="24 Royal Varieties of Kozhikoden Halwa Box",
                variant_label="960g (24 Pcs)",
                unit_price=Decimal("999.00"),
                quantity=1,
                line_total=Decimal("999.00"),
            )
            OrderItem.objects.create(
                order=sample_order,
                product=prod_map["pistachio-kunafa-artisanal-halwa"],
                product_title="Pistachio Kunafa Artisanal Halwa",
                variant_label="400g Signature Box",
                unit_price=Decimal("649.00"),
                quantity=1,
                line_total=Decimal("649.00"),
            )

        if CorporateInquiry.objects.count() == 0:
            CorporateInquiry.objects.create(
                name="Siddharth Pillai",
                company_name="Malabar Tech Labs",
                email="siddharth@malabartech.in",
                phone="9847012345",
                estimated_boxes=150,
                occasion="Annual Onam & Diwali Gifting",
                message="Looking for custom sleeve branding with 24-piece assorted halwa boxes delivered to Kochi & Bengaluru offices.",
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
                "product": prod_map["24-royal-varieties-kozhikoden-halwa"],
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
                "product": prod_map["pistachio-kunafa-artisanal-halwa"],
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
                "product": prod_map["kozhikoden-black-jaggery-halwa"],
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
                "product": prod_map["malabar-tender-coconut-halwa"],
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
                "product": prod_map["kairali-royal-heritage-gifting-hamper"],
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
                "product": prod_map["brass-uruli-family-feast-trio"],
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
