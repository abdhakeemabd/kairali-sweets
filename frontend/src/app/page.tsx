import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";

import { AvailableAcrossIndia } from "@/components/available-across-india";
import { CouponRewardsSection } from "@/components/coupon-rewards-section";
import { CraftSecretSection } from "@/components/craft-secret-section";
import { CustomBoxBuilder } from "@/components/custom-box-builder";
import { CustomerVideoReviews } from "@/components/customer-video-reviews";
import { HeroBannerSlider } from "@/components/hero-banner-slider";
import { HomeProductTabs } from "@/components/home-product-tabs";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { TrackOrderCta } from "@/components/track-order-cta";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getProducts, getStorefrontHome } from "@/lib/api";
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

const TALKING_HIGHLIGHTS = [
  "★ Food Critics • Authentic SM Street Gloss",
  "★ Corporate Gift Teams • Custom Logo Gold Sleeves",
  "★ 1.25L+ Families Across 28 Indian States",
  "★ 100% Cold-Pressed Kerala Coconut Oil",
  "★ Viral Pistachio Kunafa & 24-Box Favorite",
  "★ Same-Day Kerala & 2–5 Day Pan-India Air Dispatch",
];

const HOME_FAQS = [
  {
    q: "Does Kairali Sweets use maida, palm oil, or artificial preservatives?",
    a: "Never. Every batch of Kairali Sweets Kozhikoden halwa is slow-cooked with pure cold-pressed Kerala coconut oil or cow ghee, unrefined palm jaggery, real fruit pulp, and whole-wheat / tapioca extract.",
  },
  {
    q: "How fast is delivery across Kerala and the rest of India?",
    a: "Orders within Kerala qualify for same-day or next-day dispatch. Pan-India metro and tier-1/2 deliveries arrive within 2 to 5 business days in cushioned vacuum-sealed boxes.",
  },
  {
    q: "What is the shelf life of your Kozhikoden halwa and Kerala snacks?",
    a: "Unopened vacuum-sealed halwa boxes stay fresh for 30 to 45 days at room temperature away from direct sunlight. Once opened, enjoy within 10–14 days for peak glossy texture.",
  },
  {
    q: "Can I customize assorted boxes or order corporate / wedding hampers?",
    a: "Yes! Use the Custom Gift Box Builder on this page to mix and match individual packs with automatic coupon savings, or submit a bulk inquiry via our Corporate Gifting page for 25+ branded boxes.",
  },
];

export default async function HomePage() {
  const [data, allProducts] = await Promise.all([getStorefrontHome(), getProducts()]);
  const videoReviews =
    data.video_reviews && data.video_reviews.length > 0
      ? data.video_reviews
      : FALLBACK_VIDEO_REVIEWS;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <div className="bg-white text-neutral-900">
      <JsonLd data={faqSchema} />

      {/* 1. Full-Bleed Obsidian & Gold Hero Slider */}
      <HeroBannerSlider />

      {/* 2. MAIN HIGHLIGHT: Available Across India */}
      <AvailableAcrossIndia />

      {/* 3. Shop by Category Grid with Item Counts */}
      <section className="border-b border-neutral-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c8963e]">
                Curated Collections
              </p>
              <h2 className="mt-0.5 text-xl sm:text-2xl font-bold text-[#141414]">
                All <span className="font-serif italic text-[#c8963e]">Categories</span>
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-[#141414] hover:text-[#c8963e] inline-flex items-center gap-1 shrink-0"
            >
              View All {allProducts.length} Sweets <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-7">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group flex flex-col items-center rounded-2xl border border-neutral-200 bg-[#faf8f4] p-2.5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#c8963e] hover:bg-white hover:shadow-md"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white">
                  <Image
                    src={cat.image_url}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 22vw, 14vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="mt-2.5 px-1 text-xs font-semibold text-[#141414] group-hover:text-[#c8963e] leading-snug transition-colors">
                  {cat.name}
                </span>
                {typeof cat.product_count === "number" && cat.product_count > 0 && (
                  <span className="text-[10px] font-medium text-neutral-500">
                    {cat.product_count} varieties
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Exclusive Savings & Repeat Buyer Coupon Method */}
      <CouponRewardsSection />

      {/* 5. Interactive Collection Focus Tabs (Easy Quick-Buy Grid) */}
      <HomeProductTabs
        allProducts={allProducts}
        bestsellers={data.bestsellers}
        trending={data.trending}
        festive={data.festive}
        deals={data.deals}
      />

      {/* 6. Festive & Celebration Treats (Obsidian & Antique Gold Spotlight) */}
      <section className="bg-[radial-gradient(ellipse_at_top,#2a2113_0%,#181511_55%,#141414_100%)] border-y border-[#c8963e]/30 py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2.5 mb-9">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold italic text-white">
              Festive &amp; <span className="text-[#c8963e]">Celebration Treats</span>
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-lg mx-auto">
              Curated luxury gift hampers and assorted Kozhikoden halwa boxes crafted for
              Onam, Vishu, Diwali, weddings, and corporate gifting.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                href="/collections/festive-editions"
                className="rounded-lg bg-[#c8963e] px-5 py-2 text-xs font-bold text-[#141414] hover:bg-[#f5c542] transition-colors"
              >
                Explore Gift Boxes
              </Link>
              <Link
                href="/corporate-gifting"
                className="rounded-lg border border-white/30 bg-white/10 px-5 py-2 text-xs font-bold text-white hover:border-[#c8963e] transition-colors"
              >
                Corporate Bulk Orders
              </Link>
            </div>
          </div>

          <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-3 text-neutral-900">
            {data.festive.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Interactive Custom Gift Box Builder */}
      <CustomBoxBuilder products={allProducts} />

      {/* 7. Warm Gold Tasting Box Callout Strip */}
      <section className="bg-gradient-to-r from-[#f8d774] via-[#f5c542] to-[#f8d774] border-b border-[#e3b22b]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="text-base sm:text-lg font-bold text-neutral-950">
              Still deciding? Start with our 6-Flavor Sample Box &amp; taste the Kozhikode craft.
            </p>
            <p className="text-xs text-neutral-800">
              Includes Black Jaggery • Tender Coconut • Alphonso Mango • Cashew • Strawberry • Kiwi
            </p>
          </div>
          <Link
            href="/products/6-varieties-of-delicious-calicut-halwa"
            className="shrink-0 rounded-xl bg-[#141414] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-neutral-800 transition-colors"
          >
            Shop 6-Variety Box • ₹450
          </Link>
        </div>
      </section>

      {/* 8. "The Secret Inside Every Slice" Interactive 6-Pillar Craft Section */}
      <CraftSecretSection />

      {/* 9. "The Halwa Stories" Curated Flavor Cards */}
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

      {/* 10. Social Proof Marquee Strip ("They're Talking About Kairali") */}
      <section className="bg-[#141414] py-3.5 text-white border-y border-[#c8963e]/30 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs font-semibold tracking-wider text-[#f5c542]">
          {[...TALKING_HIGHLIGHTS, ...TALKING_HIGHLIGHTS].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#c8963e]" />
              {text}
            </span>
          ))}
        </div>
      </section>

      {/* 11. Customer Reviews & 1-Row Video Reviews Slider */}
      <section className="border-b border-neutral-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              Real Customers, <span className="font-serif italic text-[#c8963e]">Real Reviews</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-500">
              4.9 / 5 average rating across 1,25,000+ boxes delivered pan-India
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.featured_reviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-[#faf8f4] p-5"
              >
                <div>
                  <div className="flex items-center gap-0.5 mb-2.5">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-[#c8963e] text-[#c8963e]" />
                    ))}
                  </div>
                  <p className="text-xs font-bold text-neutral-900">{rev.title}</p>
                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    “{rev.comment}”
                  </p>
                </div>
                <p className="mt-4 pt-3 border-t border-neutral-200 text-xs font-semibold text-neutral-800 flex items-center justify-between">
                  <span>
                    {rev.author_name} <span className="font-normal text-neutral-500">• {rev.city}</span>
                  </span>
                  <ShieldCheck className="h-3.5 w-3.5 text-[#c8963e]" />
                </p>
              </div>
            ))}
          </div>

          <CustomerVideoReviews videos={videoReviews} />
        </div>
      </section>

      {/* 12. "Serve with Kairali" Obsidian & Antique Gold Pairings */}
      <section className="bg-[#141414] py-14 text-white border-b border-[#c8963e]/30">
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
                className="overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-md flex flex-col"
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

      {/* 13. Heritage Story + Interactive FAQ Accordion */}
      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-neutral-200 shadow-sm">
              <Image
                src="/images/kairali/brand/hero_banner.jpeg"
                alt="Kairali Sweets Authentic Kozhikoden Halwa Platter"
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900">
                A <span className="font-serif italic text-[#c8963e]">Tradition</span> Worth Protecting
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                For decades, Kozhikode’s famed Sweet Meat Street has been India’s capital of
                slow-cooked halwa. At Kairali Sweets, every tray honors that heritage — crafted in
                heavy brass urulis over steady flames without shortcuts, refined flour, or palm oil.
              </p>
              <Link
                href="/our-story"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141414] hover:text-[#c8963e]"
              >
                Read Our Heritage Story <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c8963e]">
              Quick Answers Before You Order
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141414]">
              Frequently Asked Questions
            </h2>
            <div className="rounded-2xl border border-neutral-200 bg-[#faf8f4] px-5 py-2">
              <Accordion type="single" collapsible defaultValue="faq-0">
                {HOME_FAQS.map((item, idx) => (
                  <AccordionItem key={item.q} value={`faq-${idx}`}>
                    <AccordionTrigger className="text-sm font-bold text-[#141414] hover:text-[#c8963e]">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </section>

      {/* 14. Warm Gold "Prefer to Order on WhatsApp?" Strip */}
      <section className="bg-[#f3e6c8] py-8 border-t border-[#c8963e]/40">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:text-left sm:px-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#141414]">
              Prefer to Order on WhatsApp or Need Bulk Gifting?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-700">
              Instant support for corporate boxes, wedding favors, and custom hampers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://wa.me/919847024800?text=Hi%20Kairali%20Sweets!%20I%20would%20like%20to%20order%20Kozhikoden%20Halwa."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#141414] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#c8963e] transition-colors"
            >
              <MessageCircle className="h-4 w-4 text-[#f5c542]" />
              Order on WhatsApp
            </a>
            <Link
              href="/corporate-gifting"
              className="inline-flex items-center gap-2 rounded-xl border border-[#141414] bg-white px-5 py-2.5 text-xs font-bold text-[#141414] hover:bg-[#141414] hover:text-white transition-colors"
            >
              Bulk &amp; Corporate Inquiry
            </Link>
            <TrackOrderCta />
          </div>
        </div>
      </section>
    </div>
  );
}
