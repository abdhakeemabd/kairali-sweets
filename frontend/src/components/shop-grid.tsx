"use client";

import React from "react";
import Link from "next/link";

import { ProductCard } from "@/components/product-card";
import { useStore } from "@/context/store-context";
import type { Product } from "@/lib/types";

export function ShopGrid({
  products,
  wishlistOnly,
}: {
  products: Product[];
  wishlistOnly: boolean;
}) {
  const { wishlist } = useStore();
  const visible = wishlistOnly
    ? products.filter((p) => wishlist.includes(p.id))
    : products;

  if (visible.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-white p-12 text-center">
        <p className="font-serif text-xl font-bold text-jaggery">
          {wishlistOnly ? "Your wishlist is empty" : "No matching sweets found"}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {wishlistOnly
            ? "Tap the heart icon on any halwa box or Kerala snack to save it here."
            : "Try clearing your search or explore all our signature Kozhikoden halwas."}
        </p>
        <Link
          href="/shop"
          className="mt-4 inline-block rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-ivory"
        >
          {wishlistOnly ? "Browse All Sweets" : "Reset Filters"}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {visible.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
