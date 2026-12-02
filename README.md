# Kairali Sweets — Artisanal Kozhikoden Halwa Storefront & Admin

A Fulva-inspired luxury D2C e-commerce platform for **Kairali Sweets**, built with **Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui** on the frontend and **Python + Django REST Framework** on the backend.

## Features

- **Fulva-Inspired Luxury Storefront**: Announcement ticker, editorial hero section, visual category strip, bestsellers & trending grids, heritage timeline (*The Sweet Story of Kairali*), customer testimonials, and corporate gifting funnel.
- **Full SEO Setup**: Next.js `Metadata` & `generateMetadata`, OpenGraph & Twitter cards, canonical URLs, dynamic `sitemap.xml` & `robots.txt`, and JSON-LD structured data (`Organization`, `Product`, `Offer`, `AggregateRating`, `BreadcrumbList`, `FAQPage`, `Bakery`).
- **Dummy Razorpay Checkout Flow**: Full order creation + interactive Razorpay Test Mode modal (UPI / Card / Netbanking simulation with success/failure testing) + Cash on Delivery + coupon validation (`KAIRALI10`, `FESTIVE150`).
- **Customer Account & Live Order Tracking**: Register/login with JWT, order history, and public order tracking (`/track-order` — sample order: `KS-2026-DEMO01`).
- **Store Admin Panel (`/admin`)**: KPI overview, full CRUD for products & categories, order fulfillment status & payment updates, corporate inquiry management, and promo coupon management.

## Running Locally

### 1. Backend (Django REST API)

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_kairali
.\.venv\Scripts\python.exe manage.py runserver 8001
```

### 2. Frontend (Next.js)

```powershell
cd frontend
npm run dev
```

Open:
- **Storefront**: http://localhost:3000
- **Admin Panel**: http://localhost:3000/admin
- **Django Admin**: http://127.0.0.1:8001/django-admin/

## Demo Credentials

- **Admin**: `admin` / `kairali123`
- **Customer**: `ananya` / `kairali123`
- **Coupons**: `KAIRALI10` (10% off above ₹499), `FESTIVE150` (₹150 off above ₹999)
