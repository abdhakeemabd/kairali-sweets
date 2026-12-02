"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/types";

interface HomeProductTabsProps {
  bestsellers: Product[];
  trending: Product[];
  festive: Product[];
  deals: Product[];
}

const TAB_CONFIG = [
  { id: "bestsellers", label: "Bestsellers" },
  { id: "trending", label: "Trending & Fusion" },
  { id: "festive", label: "Festive & Gifting" },
  { id: "deals", label: "Unbeatable Deals" },
] as const;

export function HomeProductTabs({
  bestsellers,
  trending,
  festive,
  deals,
}: HomeProductTabsProps) {
  const [active, setActive] = useState<(typeof TAB_CONFIG)[number]["id"]>("bestsellers");

  const activeProducts =
    active === "bestsellers"
      ? bestsellers
      : active === "trending"
      ? trending
      : active === "festive"
      ? festive
      : deals;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            Seasonal & Signature Edit
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-jaggery sm:text-4xl">
            Curated Boxes & Halwas
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {TAB_CONFIG.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer border ${
                active === tab.id
                  ? "bg-jaggery text-ivory border-jaggery shadow-xs"
                  : "bg-white text-foreground border-border hover:bg-secondary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {activeProducts.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="text-center pt-2">
        <Button variant="outline" size="lg" asChild>
          <Link href="/shop">
            Explore All Artisanal Sweets
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
