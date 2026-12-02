import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  Star,
} from "lucide-react";

import { CustomerVideoReviews } from "@/components/customer-video-reviews";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { TrackOrderCta } from "@/components/track-order-cta";
import { getStorefrontHome } from "@/lib/api";
import { FALLBACK_VIDEO_REVIEWS } from "@/lib/fallback-data";

const HALWA_STORIES = [
  {
    title: "24 Varieties Box",
    tag: "Bestseller",
    image: "/images/kairali/products/24-variety-premium-kozhikoden-halwa-box.jpg",
    href: "/products/24-variety-premium-kozhikoden-halwa-box",
  },
  {
    title: "Omani Black Halwa",
    tag: "Heritage",
    image: "/images/kairali/products/omani-black-halwa.png",
    href: "/products/omani-black-halwa",
  },
  {
    title: "Pistachio Kunafa",
    tag: "Viral Hit",
    image: "/images/kairali/products/pistachio-kunafa-2.jpg",
    href: "/products/pistachio-kunafa-2",
  },
  {
    title: "Raffaello Halwa",
    tag: "Gourmet",
    image: "/images/kairali/products/raffaello-halwa.jpg",
    href: "/products/raffaello-halwa",
  },
  {
    title: "Tender Coconut",
    tag: "Fresh Pulp",
    image: "/images/kairali/products/tender-coconut-halwa.jpg",
    href: "/products/tender-coconut-halwa",
  },
  {
    title: "12 Varieties Box",
    tag: "Gifting",
    image: "/images/kairali/products/12-premium-varieties-of-authentic-kozhikoden-halwa.jpg",
    href: "/products/12-premium-varieties-of-authentic-kozhikoden-halwa",
  },
];

const SERVING_IDEAS = [
  {
    title: "Omani Black Halwa & Vanilla Scoop",
    desc: "Warm a slice of Omani Black Halwa for 10 seconds and top with cold Madagascar vanilla bean ice cream.",
    image: "/images/kairali/products/omani-black-halwa.png",
  },
  {
    title: "Pistachio Kunafa Espresso Pairing",
    desc: "Serve chilled Pistachio Kunafa squares alongside black Malabar coffee for crisp, nutty contrast.",
    image: "/images/kairali/products/kunafa-halwa.jpeg",
  },
  {
    title: "Tender Coconut Chilled Parfait",
    desc: "Dice Malabar Tender Coconut Halwa over layered Greek yogurt, toasted coconut ribbons, and saffron.",
    image: "/images/kairali/products/tender-coconut-halwa.jpg",
  },
  {
    title: "Festive 12-Flavor Mithai Board",
    desc: "Arrange 12 authentic Kozhikoden squares with roasted Kollam cashews for effortless hosting.",
    image: "/images/kairali/products/6-varieties-of-delicious-calicut-halwa.jpg",
  },
];

export default async function HomePage() {
  const data = await getStorefrontHome();
  const videoReviews =
    data.video_reviews && data.video_reviews.length > 0
      ? data.video_reviews
      : FALLBACK_VIDEO_REVIEWS;
  const popularProducts = [...data.bestsellers, ...data.trending].filter(
    (p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx
  );

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Does Kairali Sweets use maida, palm oil, or preservatives?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "No. Every batch of Kairali Sweets Kozhikoden halwa is crafted with cold-pressed Kerala coconut oil or pure cow ghee, unrefined palm jaggery, real fruit pulp, and zero artificial preservatives.",
        },
      },
      {
        "@type": "Question",
        name: "How long does pan-India delivery take?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Orders inside Kerala enjoy same-day or next-day delivery. Metro & pan-India deliveries arrive within 2 to 5 business days in cushioned vacuum-sealed boxes.",
        },
      },
    ],
  };

  return (
    <div className="bg-white text-neutral-900">
      <JsonLd data={faqSchema} />

      {/* 1. KS Logo Obsidian-to-Antique Gold Hero Banner */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_75%_45%,#362814_0%,#1c1812_52%,#141414_100%)] border-b border-[#c8963e]/25 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="space-y-5 lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f5c542]">
              Authentic Kozhikoden Craft
            </p>
            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[54px]">
              24 Varieties{" "}
              <span className="block font-serif italic font-normal text-[#f5c542]">
                Kozhikoden Halwa
              </span>
            </h1>
            <p className="max-w-md text-sm sm:text-base text-white/80 leading-relaxed">
              Slow-cooked in brass urulis with pure cold-pressed coconut oil and unrefined
              palm jaggery. Zero maida, zero palm oil, zero preservatives.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/products/24-variety-premium-kozhikoden-halwa-box"
                className="inline-flex items-center gap-2 rounded-md bg-[#c8963e] px-6 py-3 text-sm font-bold text-white hover:bg-[#b58430] transition-colors"
              >
                Buy Now
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-md border border-white/40 bg-white/5 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              >
                Explore More
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#c8963e]/25 pt-5 max-w-md">
              <div>
                <p className="text-lg sm:text-xl font-bold text-white">1L+</p>
                <p className="text-[11px] text-white/65">Happy Customers</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-white">0%</p>
                <p className="text-[11px] text-white/65">Preservatives & Maida</p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-bold text-white">24+</p>
                <p className="text-[11px] text-white/65">Artisan Flavors</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Link
              href="/products/24-variety-premium-kozhikoden-halwa-box"
              className="group relative mx-auto block aspect-[16/11] max-w-xl overflow-hidden rounded-2xl border border-[#c8963e]/30 shadow-2xl"
            >
              <Image
                src="/images/kairali/products/24-variety-premium-kozhikoden-halwa-box.jpg"
                alt="24 Variety Premium Kozhikoden Halwa Box"
                fill
                priority
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-white/95">
                <span className="font-semibold">24 Variety Premium Kozhikoden Halwa Box</span>
                <span className="rounded bg-[#f5c542] px-2.5 py-1 font-bold text-neutral-950">
                  ₹1,250 Only
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Compact "All Categories" Square Strip */}
      <section className="border-b border-neutral-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-800 shrink-0">
              All Categories
            </h2>
            <div className="flex items-start gap-4 overflow-x-auto pb-2 sm:pb-0">
              {data.categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/collections/${cat.slug}`}
                  className="group flex w-20 sm:w-24 shrink-0 flex-col items-center text-center"
                >
                  <div className="relative h-16 w-16 sm:h-20 sm:w-20 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:border-[#c8963e]">
                    <Image
                      src={cat.image_url}
                      alt={cat.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <span className="mt-2 text-[11px] font-medium text-neutral-700 group-hover:text-[#c8963e] leading-tight">
                    {cat.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. KS Obsidian & Antique Gold "Festive & Celebration Treats" 3-Card Section */}
      <section className="bg-[radial-gradient(ellipse_at_top,#2a2113_0%,#181511_55%,#141414_100%)] border-y border-[#c8963e]/30 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2.5 mb-9">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold italic text-white">
              Festive &amp; <span className="text-[#c8963e]">Celebration Treats</span>
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-lg mx-auto">
              Curated luxury gift hampers and assorted Kozhikoden halwa boxes crafted for
              Onam, Vishu, Diwali, weddings, and family celebrations.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                href="/collections/festive-editions"
                className="rounded-md bg-[#c8963e] px-5 py-2 text-xs font-bold text-white hover:bg-[#b58430] transition-colors"
              >
                Buy Now
              </Link>
              <Link
                href="/shop"
                className="rounded-md bg-white px-5 py-2 text-xs font-bold text-neutral-900 hover:bg-neutral-100 transition-colors"
              >
                View All
              </Link>
            </div>
          </div>

          <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3 text-neutral-900">
            {data.festive.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </div>
      </section>

      {/* 4. "Also Available On" Trust Strip */}
      <section className="border-b border-neutral-200 bg-[#fafafa] py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-6 px-4 text-xs sm:gap-10">
          <span className="font-medium text-neutral-500">Also Available On:</span>
          {["Amazon", "Flipkart", "Blinkit", "Swiggy Instamart", "BigBasket", "Meesho"].map(
            (brand) => (
              <span
                key={brand}
                className="font-serif text-sm sm:text-base font-bold tracking-tight text-neutral-700"
              >
                {brand}
              </span>
            )
          )}
        </div>
      </section>

      {/* 5. "The Halwa Stories" Curated Flavor Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">
            The <span className="font-serif italic text-[#c8963e]">Halwa</span> Stories
          </h2>
          <Link
            href="/shop"
            className="text-xs font-semibold text-[#141414] hover:text-[#c8963e] inline-flex items-center gap-1"
          >
            Explore All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {HALWA_STORIES.map((story) => (
            <Link
              key={story.title}
              href={story.href}
              className="group relative aspect-square overflow-hidden rounded-xl border border-neutral-200 bg-[#141414] shadow-sm transition-colors hover:border-[#c8963e]/70"
            >
              <Image
                src={story.image}
                alt={story.title}
                fill
                sizes="(max-width: 768px) 50vw, 16vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <div className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                {story.tag}
              </div>
              <div className="absolute inset-x-2.5 bottom-3 space-y-1.5">
                <p className="text-xs font-bold text-white leading-tight">{story.title}</p>
                <span className="inline-flex items-center gap-1 rounded bg-[#c8963e] px-2.5 py-0.5 text-[10px] font-bold text-white group-hover:bg-[#b58430] transition-colors">
                  Shop Now <ArrowRight className="h-2.5 w-2.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. "Most Popular Products" 5-Column Grid */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">
            Most <span className="font-serif italic text-[#c8963e]">Popular</span> Products
          </h2>
          <Link
            href="/shop"
            className="text-xs font-semibold text-neutral-700 hover:text-[#c8963e] inline-flex items-center gap-1"
          >
            View All Products <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {popularProducts.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} compact />
          ))}
        </div>
      </section>

      {/* 7. Warm Gold Sample Box Banner */}
      <section className="bg-gradient-to-r from-[#f8d774] via-[#f5c542] to-[#f8d774] border-y border-[#e3b22b]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="text-base sm:text-lg font-bold text-neutral-950">
              Still confused? Grab a 6-Flavor Sample Box &amp; taste the Kozhikode craft.
            </p>
            <p className="text-xs text-neutral-800">
              Includes Black Jaggery • Tender Coconut • Alphonso Mango • Cashew • Strawberry • Kiwi
            </p>
          </div>
          <Link
            href="/products/6-signature-flavors-tasting-box"
            className="shrink-0 rounded-md bg-white px-5 py-2.5 text-xs font-bold text-neutral-950 shadow-xs hover:bg-neutral-100 transition-colors"
          >
            Shop Sample Box • ₹499
          </Link>
        </div>
      </section>

      {/* 8. "In the Spotlight" Section */}
      <section className="bg-[radial-gradient(circle_at_center,#fef3c7_0%,#ffffff_70%)] py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              In the <span className="font-serif italic text-[#854d0e]">Spotlight</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-600">
              Small-batch signatures crafted fresh every morning in our SM Street kitchen.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {data.trending.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 9. "What Our Customers Say" + Photo Strip */}
      <section className="border-t border-neutral-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              What Our Customers Say
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-500">
              4.9 / 5 average rating across 1,25,000+ boxes delivered pan-India
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.featured_reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-[#fafafa] p-5"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-2.5">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-[#f5c542] text-[#f5c542]" />
                    ))}
                  </div>
                  <p className="text-xs font-bold text-neutral-900">{rev.title}</p>
                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    “{rev.comment}”
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-neutral-200 text-xs font-semibold text-neutral-800">
                  {rev.author_name}{" "}
                  <span className="font-normal text-neutral-500">• {rev.city}</span>
                </p>
              </div>
            ))}
          </div>

          <CustomerVideoReviews videos={videoReviews} />
        </div>
      </section>

      {/* 10. "Serve with Kairali" Obsidian & Antique Gold Section */}
      <section className="bg-[#141414] py-14 text-white border-y border-[#c8963e]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c8963e]">
                Dessert Pairings
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold">
                Serve with <span className="font-serif italic text-[#c8963e]">Kairali</span>
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-[#c8963e] hover:underline inline-flex items-center gap-1"
            >
              Shop All Flavors <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SERVING_IDEAS.map((idea) => (
              <div
                key={idea.title}
                className="overflow-hidden rounded-xl bg-white text-neutral-900 shadow-md flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-neutral-100">
                  <Image
                    src={idea.image}
                    alt={idea.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <h3 className="text-sm font-bold text-neutral-950">{idea.title}</h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">{idea.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. "A Tradition Worth Protecting" Heritage Block */}
      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-neutral-200 shadow-sm">
              <Image
                src="/images/kairali/brand/hero_banner.jpeg"
                alt="Kairali Sweets Authentic Kozhikoden Halwa Platter"
                fill
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              A <span className="font-serif italic text-[#c8963e]">Tradition</span> Worth Protecting
            </h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              For centuries, Kozhikode’s famed Sweet Meat Street has been India’s capital of
              slow-cooked halwa. At Kairali Sweets, every tray honors that heritage — crafted in
              heavy brass urulis over steady flames without shortcuts, refined flour, or palm oil.
            </p>
            <div className="rounded-lg border border-neutral-200 bg-[#fafafa] p-4 text-xs text-neutral-700 leading-relaxed">
              “Real Malabar palm jaggery, freshly pressed coconut oil, and 6 hours of patient
              wooden-paddle stirring give Kairali Halwa its signature clean, non-greasy gloss.”
            </div>
            <Link
              href="/our-story"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141414] hover:text-[#c8963e]"
            >
              Read Our Heritage Story <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 12. Warm Gold "Prefer to Order on WhatsApp?" Strip */}
      <section className="bg-[#f3e6c8] py-8 border-t border-[#c8963e]/40">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:text-left sm:px-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#141414]">
              Prefer to Order on WhatsApp or Bulk Gifting?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700">
              Instant support for corporate boxes, wedding favors, and custom hampers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/corporate-gifting"
              className="inline-flex items-center gap-2 rounded-md bg-[#141414] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#c8963e] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Bulk &amp; Corporate Inquiry
            </Link>
            <TrackOrderCta />
          </div>
        </div>
      </section>
    </div>
  );
}
