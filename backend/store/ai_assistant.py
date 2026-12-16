"""Catalog-grounded AI shopping concierge for Kairali Sweets."""

import json
import os
import re
import urllib.request
from decimal import Decimal

from django.db.models import Q

from .models import Coupon, Product
from .serializers import ProductSerializer

STOP_WORDS = {
    "i",
    "me",
    "my",
    "we",
    "you",
    "your",
    "the",
    "a",
    "an",
    "and",
    "or",
    "of",
    "for",
    "to",
    "in",
    "on",
    "with",
    "is",
    "are",
    "can",
    "do",
    "does",
    "what",
    "which",
    "show",
    "give",
    "find",
    "need",
    "want",
    "buy",
    "order",
    "please",
    "best",
    "good",
    "any",
    "have",
    "has",
    "tell",
    "about",
    "me",
    "some",
    "sweet",
    "sweets",
    "kairali",
    "price",
    "cost",
    "how",
    "much",
    "under",
    "below",
    "less",
    "than",
    "rs",
    "inr",
}


def _extract_budget(text: str) -> Decimal | None:
    match = re.search(
        r"(?:under|below|within|upto|up to|less than|<=?)\s*(?:rs\.?|inr|₹)?\s*(\d{2,5})",
        text.lower(),
    )
    if match:
        return Decimal(match.group(1))
    return None


def _match_products(message: str, limit: int = 4) -> list[Product]:
    lower = message.lower()
    qs = Product.objects.filter(is_active=True).select_related("category")
    budget = _extract_budget(lower)
    if budget is not None:
        qs = qs.filter(price__lte=budget)

    if any(k in lower for k in ("gift", "box", "boxes", "hamper", "diwali", "onam", "vishu", "eid", "wedding")):
        box_qs = qs.filter(Q(category__slug="assorted-boxes") | Q(is_festive=True)).order_by("-is_bestseller", "price")
        if box_qs.exists():
            return list(box_qs[:limit])

    if any(k in lower for k in ("snack", "chips", "mixture", "murukku", "chocolate", "savory", "savoury", "crispy")):
        snack_qs = qs.filter(category__slug="snacks-items").order_by("-is_deal", "price")
        if snack_qs.exists():
            return list(snack_qs[:limit])

    if any(k in lower for k in ("fruit halwa", "fruit halwas", "tropical")):
        fruit_qs = qs.filter(category__slug="fruit-halwas")
        if fruit_qs.exists():
            return list(fruit_qs.order_by("-rating")[:limit])

    tokens = [
        tok[:-1] if len(tok) > 4 and tok.endswith("s") else tok
        for tok in re.findall(r"[a-z0-9]+", lower)
        if tok not in STOP_WORDS and len(tok) >= 2
    ]

    if tokens:
        scored: list[tuple[int, Product]] = []
        for prod in qs:
            haystack_title = prod.title.lower()
            haystack_cat = prod.category.name.lower()
            haystack_body = f"{prod.subtitle} {prod.description}".lower()
            score = 0
            for tok in tokens:
                if tok in haystack_title:
                    score += 5
                elif tok in haystack_cat:
                    score += 3
                elif tok in haystack_body:
                    score += 1
            if score > 0:
                scored.append((score, prod))
        if scored:
            scored.sort(key=lambda pair: (-pair[0], not pair[1].is_bestseller, pair[1].price))
            return [p for _, p in scored[:limit]]

    if any(k in lower for k in ("deal", "offer", "discount", "cheap", "budget")):
        return list(qs.filter(is_deal=True).order_by("price")[:limit] or qs.order_by("price")[:limit])

    if any(k in lower for k in ("trend", "viral", "new", "special")):
        return list(qs.filter(is_trending=True).order_by("-rating")[:limit])

    if budget is not None:
        return list(qs.order_by("-is_bestseller", "price")[:limit])

    return list(qs.filter(is_bestseller=True).order_by("-rating")[:limit])


def _try_llm_reply(message: str, history: list[dict], matched: list[Product], coupons: list[Coupon]) -> str | None:
    """Optional LLM phrasing when OPENAI_API_KEY or GEMINI_API_KEY is configured."""
    openai_key = os.environ.get("OPENAI_API_KEY", "").strip()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not openai_key and not gemini_key:
        return None

    catalog_summary = "\n".join(
        f"- {p.title} ({p.category.name}, {p.weight_label}): ₹{p.price} — slug: {p.slug}"
        for p in matched
    )
    coupon_summary = ", ".join(
        f"{c.code} ({c.description})" for c in coupons
    ) or "None active"
    system_prompt = (
        "You are a friendly Kairali Sweets store host from our Kozhikode kitchen (never refer to yourself as AI or a bot). "
        "Facts: Zero maida, zero palm oil, zero artificial preservatives; crafted with pure cold-pressed coconut oil and palm jaggery; "
        "25-30 days room-temperature shelf life; free shipping above ₹799 (₹79 below); pan-India delivery in 2-5 business days "
        "(same/next day in Kerala); Online payments only via Razorpay (UPI/Cards/Netbanking) — Cash on Delivery is not available. "
        f"Active coupons: {coupon_summary}. "
        f"Relevant products from catalog:\n{catalog_summary}\n"
        "Answer naturally and concisely in 2-4 sentences using ONLY verified facts and prices above."
    )

    try:
        if openai_key:
            messages = [{"role": "system", "content": system_prompt}]
            for item in history[-6:]:
                role = "assistant" if item.get("role") == "assistant" else "user"
                messages.append({"role": role, "content": str(item.get("content", ""))[:500]})
            messages.append({"role": "user", "content": message})

            req = urllib.request.Request(
                "https://api.openai.com/v1/chat/completions",
                data=json.dumps({"model": "gpt-4o-mini", "messages": messages, "max_tokens": 240, "temperature": 0.5}).encode("utf-8"),
                headers={"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                return body["choices"][0]["message"]["content"].strip()

        if gemini_key:
            prompt_text = f"{system_prompt}\n\nCustomer: {message}"
            req = urllib.request.Request(
                f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}",
                data=json.dumps({"contents": [{"parts": [{"text": prompt_text}]}]}).encode("utf-8"),
                headers={"Content-Type": "application/json"},
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                return body["candidates"][0]["content"]["parts"][0]["text"].strip()
    except Exception:
        return None
    return None


def generate_ai_chat_response(message: str, history: list | None = None, cart_total: float = 0) -> dict:
    """Return warm store host reply; attach product cards ONLY for product-related queries."""
    clean_msg = (message or "").strip()
    history = history if isinstance(history, list) else []
    lower = clean_msg.lower()

    coupons = list(Coupon.objects.filter(is_active=True))
    budget = _extract_budget(lower)

    product_intent = (
        budget is not None
        or any(
            k in lower
            for k in (
                "halwa",
                "kunafa",
                "omani",
                "raffaello",
                "snack",
                "chip",
                "mixture",
                "murukku",
                "chocolate",
                "gift box",
                "boxes",
                "box",
                "assorted",
                "flavor",
                "flavour",
                "variety",
                "varieties",
                "mango",
                "coconut",
                "kiwi",
                "guava",
                "fig",
                "date",
                "pista",
                "pistachio",
                "walnut",
                "banana",
                "pineapple",
                "strawberry",
                "fruit",
                "bestseller",
                "popular",
                "trending",
                "deal",
                "under ",
                "below ",
                "recommend",
                "suggest",
                "price of",
                "cost of",
            )
        )
    )

    matched = _match_products(clean_msg, limit=4) if product_intent else []
    serialized_products = ProductSerializer(matched, many=True).data

    llm_reply = _try_llm_reply(clean_msg, history, matched, coupons)
    if llm_reply:
        return {
            "reply": llm_reply,
            "products": serialized_products if product_intent else [],
            "suggestions": [],
            "cta": None,
        }

    # Natural non-product store answers (NO product cards, NO repeated suggestion pills)
    if any(k in lower for k in ("hi", "hello", "hey", "namaste", "good morning", "good evening")) and len(clean_msg) < 28:
        return {
            "reply": (
                "Namaskaram! Welcome to Kairali Sweets. How can I help you today? "
                "Feel free to ask about our Kozhikoden halwa flavours, gift boxes, active offers, delivery timelines, or your order."
            ),
            "products": [],
            "suggestions": [],
            "cta": None,
        }

    if any(k in lower for k in ("coupon", "promo", "code", "discount code", "offer code")):
        if coupons:
            lines = [f"• **{c.code}** — {c.description}" for c in coupons]
            reply = "Here are the promo codes you can apply at checkout:\n" + "\n".join(lines)
        else:
            reply = "We currently offer direct festive savings on select boxes plus free express shipping on orders ₹799+."
        return {
            "reply": reply,
            "products": [],
            "suggestions": [],
            "cta": {"label": "Go to Checkout", "href": "/checkout"},
        }

    if any(k in lower for k in ("corporate", "bulk", "wedding", "custom", "company", "party")) and not product_intent:
        return {
            "reply": (
                "We handle bespoke corporate, wedding, Onam, Eid & Diwali hampers starting from 25 boxes, "
                "with custom sleeve branding and multi-city pan-India delivery."
            ),
            "products": [],
            "suggestions": [],
            "cta": {"label": "Corporate & Bulk Inquiry", "href": "/corporate-gifting"},
        }

    if any(k in lower for k in ("track", "order status", "where is my order", "my order")):
        return {
            "reply": (
                "You can check your live order status and shipping updates inside your customer account under My Orders, "
                "or open our Order Tracker page."
            ),
            "products": [],
            "suggestions": [],
            "cta": {"label": "Track Order", "href": "/track-order"},
        }

    if any(k in lower for k in ("ship", "deliver", "cod", "cash on delivery", "payment", "razorpay", "free delivery", "days")):
        extra = ""
        if cart_total and cart_total < 799:
            rem = round(799 - float(cart_total))
            extra = f" You're just ₹{rem} away from free express shipping on your current cart!"
        return {
            "reply": (
                "We deliver pan-India! Orders of **₹799+** get free express shipping (₹69 flat below). "
                "Kerala deliveries arrive same/next day, and metro pan-India orders arrive in 2–5 business days in cushioned vacuum packs. "
                f"Online payment only via UPI, Cards & Netbanking (Razorpay) — Cash on Delivery is not available.{extra}"
            ),
            "products": [],
            "suggestions": [],
            "cta": None,
        }

    if any(k in lower for k in ("ingredient", "maida", "palm", "preservative", "coconut oil", "jaggery", "shelf", "expiry", "storage", "veg", "allerg", "gluten")):
        return {
            "reply": (
                "Every Kairali Sweets halwa is slow-cooked with **0% maida, 0% palm oil, and 0% artificial preservatives** — "
                "using cold-pressed Kerala coconut oil or pure ghee, palm jaggery, real fruit pulps, and roasted nuts. "
                "Packs stay fresh for **25–30 days at room temperature** in airtight vacuum seals (dry-fruit varieties contain tree nuts)."
            ),
            "products": [],
            "suggestions": [],
            "cta": None,
        }

    if any(k in lower for k in ("contact", "phone", "call", "whatsapp", "address", "location", "kozhikode", "calicut")):
        return {
            "reply": (
                "Our flagship kitchen is on **Sweet Meat Street (SM Street), Kozhikode, Kerala 673001** (open daily 9:00 AM – 9:30 PM). "
                "You can call us on `+91 495 272 4800` or reach out via our Contact page."
            ),
            "products": [],
            "suggestions": [],
            "cta": {"label": "Contact Us", "href": "/contact"},
        }

    if product_intent and matched:
        top_titles = ", ".join(p.title for p in matched[:2])
        if budget is not None:
            reply = f"Here are our Kozhikoden sweets under ₹{budget} — featuring {top_titles}:"
        else:
            reply = f"Here are our top picks matching your taste ({top_titles}):"
        return {
            "reply": reply,
            "products": serialized_products,
            "suggestions": [],
            "cta": {"label": "Browse Full Catalog", "href": "/shop"},
        }

    return {
        "reply": (
            "I'd love to help! You can ask me for specific halwa flavours (like Omani Black, Pistachio Kunafa, Tender Coconut, or Mango), "
            "6/12/24-variety gift boxes, snacks, active coupon codes, ingredients, or order tracking."
        ),
        "products": [],
        "suggestions": [],
        "cta": None,
    }
