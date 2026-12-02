"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface HeroSlide {
  badge: string;
  headlineTop: string;
  headlineGold: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  priceTag: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    badge: "Flagship Collector Box • 24 Flavors",
    headlineTop: "24 Varieties",
    headlineGold: "Kozhikoden Halwa",
    description:
      "Slow-cooked in brass urulis with pure cold-pressed coconut oil and unrefined palm jaggery. Zero maida, zero palm oil, zero preservatives.",
    ctaLabel: "Shop 24-Box",
    ctaHref: "/products/24-variety-premium-kozhikoden-halwa-box",
    secondaryLabel: "Explore All Sweets",
    secondaryHref: "/shop",
    priceTag: "₹1,250",
    image: "/images/kairali/products/24-variety-premium-kozhikoden-halwa-box-2.jpeg",
    imageAlt: "Kairali Sweets 24 Variety Premium Kozhikoden Halwa Box",
    imagePosition: "object-center lg:object-[70%_center]",
  },
  {
    badge: "Signature Gifting • 12 Authentic Flavours",
    headlineTop: "12 Varieties",
    headlineGold: "Calicut Tasting Box",
    description:
      "From Omani Black and Roasted Almond to Tender Coconut, Pomegranate & Green Chilly — curated in an heirloom gold presentation box.",
    ctaLabel: "Order Gift Box",
    ctaHref: "/products/12-premium-varieties-of-authentic-kozhikoden-halwa",
    secondaryLabel: "View Assorted Boxes",
    secondaryHref: "/collections/assorted-boxes",
    priceTag: "₹820",
    image: "/images/kairali/products/12-premium-varieties-of-authentic-kozhikoden-halwa-2.jpg",
    imageAlt: "12 Premium Varieties of Authentic Kozhikoden Halwa Box",
    imagePosition: "object-center lg:object-[78%_center]",
  },
  {
    badge: "Trending Gourmet Creation",
    headlineTop: "Pistachio",
    headlineGold: "Kunafa Halwa",
    description:
      "Crisp golden roasted kunafa strands layered inside velvety Malabar pistachio halwa — crafted fresh daily in small batches.",
    ctaLabel: "Try Kunafa Halwa",
    ctaHref: "/products/pistachio-kunafa-2",
    secondaryLabel: "Browse Dry Fruit Halwas",
    secondaryHref: "/collections/dry-fruit-halwas",
    priceTag: "₹345",
    image: "/images/kairali/products/pistachio-kunafa-2.jpg",
    imageAlt: "Kairali Sweets Pistachio Kunafa Halwa",
    imagePosition: "object-center",
  },
];

export function HeroBannerSlider() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = HERO_SLIDES[active];
  const prevSlide = () =>
    setActive((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setActive((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <section
      className="relative isolate overflow-hidden bg-[#141414] text-white border-b border-[#c8963e]/35"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Full-bleed editorial background imagery with smooth transition */}
      <div className="absolute inset-0 -z-10">
        {HERO_SLIDES.map((s, idx) => (
          <div
            key={s.image}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              idx === active ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <Image
              src={s.image}
              alt={s.imageAlt}
              fill
              priority={idx === 0}
              sizes="100vw"
              className={`object-cover ${s.imagePosition || "object-center"}`}
            />
          </div>
        ))}

        {/* Seamless Obsidian scrim so typography reads crisply over any photo */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/88 via-45% to-[#141414]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/85 via-transparent to-[#141414]/35" />
      </div>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="max-w-xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#c8963e]/45 bg-[#141414]/70 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f5c542] backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-[#c8963e]" />
            {slide.badge}
          </div>

          <h1 className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-[58px]">
            {slide.headlineTop}{" "}
            <span className="mt-1 block font-serif italic font-normal text-[#c8963e]">
              {slide.headlineGold}
            </span>
          </h1>

          <p className="max-w-lg text-sm sm:text-base text-white/85 leading-relaxed">
            {slide.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={slide.ctaHref}
              className="inline-flex items-center gap-2 rounded-lg bg-[#c8963e] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-black/30 hover:bg-[#b58430] transition-colors"
            >
              {slide.ctaLabel} • {slide.priceTag}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={slide.secondaryHref}
              className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-black/35 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm hover:border-[#c8963e] hover:bg-black/55 transition-colors"
            >
              {slide.secondaryLabel}
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[#c8963e]/30 pt-5 max-w-md">
            <div>
              <p className="text-lg sm:text-xl font-bold text-white">1.25L+</p>
              <p className="text-[11px] text-white/70">Happy Customers</p>
            </div>
            <div>
              <p className="text-lg sm:text-xl font-bold text-white">0%</p>
              <p className="text-[11px] text-white/70">Preservatives &amp; Maida</p>
            </div>
            <div>
              <p className="text-lg sm:text-xl font-bold text-white">56+</p>
              <p className="text-[11px] text-white/70">Authentic Sweets</p>
            </div>
          </div>
        </div>
      </div>

      {/* Carousel Controls */}
      <button
        type="button"
        aria-label="Previous banner slide"
        onClick={prevSlide}
        className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-sm hover:border-[#c8963e] hover:bg-[#c8963e] transition-colors cursor-pointer"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        aria-label="Next banner slide"
        onClick={nextSlide}
        className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-sm hover:border-[#c8963e] hover:bg-[#c8963e] transition-colors cursor-pointer"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Bottom Pill Dots */}
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2">
        {HERO_SLIDES.map((s, idx) => (
          <button
            key={s.headlineTop}
            type="button"
            aria-label={`Show slide ${idx + 1}: ${s.headlineTop} ${s.headlineGold}`}
            onClick={() => setActive(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === active
                ? "w-8 bg-[#c8963e]"
                : "w-2 bg-white/40 hover:bg-white/75"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
