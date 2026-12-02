"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Plus, Star } from "lucide-react";

import { useStore } from "@/context/store-context";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export function ProductCard({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  const { addItem, wishlist, toggleWishlist } = useStore();
  const isWishlisted = wishlist.includes(product.id);

  const unitPrice = Number(product.price);
  const compareAt = product.compare_at_price
    ? Number(product.compare_at_price)
    : undefined;
  const discount =
    compareAt && compareAt > unitPrice
      ? Math.round(((compareAt - unitPrice) / compareAt) * 100)
      : product.discount_percent;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image_url: product.image_url,
      variantLabel: product.weight_label,
      unitPrice,
      compareAtPrice: compareAt,
      quantity: 1,
    });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-200 hover:border-[#c8963e]/60 hover:shadow-lg">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-[#f8f6f2]"
      >
        <Image
          src={product.image_url}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded bg-[#c8963e] px-2 py-0.5 text-[11px] font-bold text-white shadow-xs">
            {discount}% OFF
          </span>
        )}
        <button
          type="button"
          aria-label="Toggle wishlist"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id, product.title);
          }}
          className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-neutral-700 shadow-xs hover:scale-105 transition-transform cursor-pointer"
        >
          <Heart
            className={`h-3.5 w-3.5 ${isWishlisted ? "fill-rose-600 text-rose-600" : ""}`}
          />
        </button>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <Link href={`/products/${product.slug}`}>
            <h3
              className={`font-semibold text-neutral-900 group-hover:text-[#c8963e] line-clamp-2 transition-colors ${
                compact ? "text-xs sm:text-sm leading-snug" : "text-sm leading-snug"
              }`}
            >
              {product.title}
            </h3>
          </Link>

          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-neutral-500">
            <span className="inline-flex items-center gap-0.5 font-semibold text-neutral-800">
              <Star className="h-3 w-3 fill-[#c8963e] text-[#c8963e]" />
              {Number(product.rating).toFixed(1)}
            </span>
            <span>({product.review_count})</span>
            <span>•</span>
            <span>{product.weight_label}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-neutral-100">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm sm:text-base font-bold text-neutral-950">
              {formatINR(unitPrice)}
            </span>
            {compareAt && compareAt > unitPrice && (
              <span className="text-[11px] text-neutral-400 line-through">
                {formatINR(compareAt)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1 rounded-md bg-[#141414] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#c8963e] transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Cart
          </button>
        </div>
      </div>
    </article>
  );
}
