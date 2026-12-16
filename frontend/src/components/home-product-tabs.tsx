"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/types";

interface HomeProductTabsProps {
  allProducts: Product[];
  bestsellers: Product[];
  trending: Product[];
  festive: Product[];
  deals: Product[];
}

const TAB_CONFIG = [
  { id: "bestsellers", label: "Bestsellers", href: "/shop?tag=bestseller" },
  { id: "assorted", label: "Assorted Boxes", href: "/collections/assorted-boxes" },
  { id: "trending", label: "Kunafa & Fusion", href: "/shop?tag=trending" },
  { id: "regional", label: "Kozhikoden Halwas", href: "/collections/regional-halwas" },
  { id: "dryfruits", label: "Dry Fruit Halwas", href: "/collections/dry-fruit-halwas" },
  { id: "snacks", label: "Kerala Snacks", href: "/collections/snacks-items" },
  { id: "deals", label: "Value Deals", href: "/shop?tag=deal" },
] as const;

export function HomeProductTabs({
  allProducts,
  bestsellers,
  trending,
  festive,
  deals,
}: HomeProductTabsProps) {
  const [active, setActive] = useState<(typeof TAB_CONFIG)[number]["id"]>("bestsellers");

  const activeProducts = useMemo(() => {
    switch (active) {
      case "bestsellers":
        return bestsellers;
      case "assorted":
        return allProducts.filter((p) => p.category_slug === "assorted-boxes");
      case "trending":
        return trending;
      case "regional":
        return allProducts.filter(
          (p) => p.category_slug === "regional-halwas" || p.category_slug === "classic-flavours"
        );
      case "dryfruits":
        return allProducts.filter((p) => p.category_slug === "dry-fruit-halwas");
      case "snacks":
        return allProducts.filter((p) => p.category_slug === "snacks-items");
      case "deals":
        return deals.length > 0 ? deals : festive;
      default:
        return bestsellers;
    }
  }, [active, allProducts, bestsellers, trending, festive, deals]);

  const activeTab = TAB_CONFIG.find((t) => t.id === active) || TAB_CONFIG[0];

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c8963e]">
            Signature Collection Focus
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#141414]">
            Shop Our <span className="font-serif italic text-[#c8963e]">Handcrafted</span> Range
          </h2>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {TAB_CONFIG.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer border ${
                active === tab.id
                  ? "bg-[#141414] text-[#f5c542] border-[#141414] shadow-sm"
                  : "bg-[#faf8f4] text-neutral-700 border-neutral-200 hover:border-[#c8963e] hover:text-[#141414]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {activeProducts.slice(0, 8).map((product) => (
          <ProductCard key={`${active}-${product.id}`} product={product} />
        ))}
      </div>

      <div className="mt-8 text-center">
        <Link
          href={activeTab.href}
          className="inline-flex items-center gap-2 rounded-full border border-[#141414] bg-white px-6 py-2.5 text-xs font-bold text-[#141414] hover:bg-[#141414] hover:text-white transition-colors"
        >
          View All {activeTab.label}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
