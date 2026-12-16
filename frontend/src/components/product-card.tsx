"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, Heart, Minus, Plus, Star } from "lucide-react";

import { useStore } from "@/context/store-context";
import type { Product, ProductVariant } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export function ProductCard({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  const {
    items,
    addItem,
    addItemSilent,
    updateQty,
    wishlist,
    toggleWishlist,
    setQuickViewProduct,
    setIsCartOpen,
  } = useStore();
  const router = useRouter();

  const variants: ProductVariant[] =
    product.variants && product.variants.length > 0
      ? product.variants
      : [
          {
            label: product.weight_label,
            price: Number(product.price),
            compare_at_price: product.compare_at_price
              ? Number(product.compare_at_price)
              : undefined,
          },
        ];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeVariant = variants[selectedIdx] || variants[0];

  const isWishlisted = wishlist.includes(product.id);
  const secondaryImage =
    product.gallery_urls && product.gallery_urls.length > 1 ? product.gallery_urls[1] : null;

  const unitPrice = Number(activeVariant.price);
  const compareAt = activeVariant.compare_at_price
    ? Number(activeVariant.compare_at_price)
    : product.compare_at_price
    ? Number(product.compare_at_price)
    : undefined;
  const discount =
    compareAt && compareAt > unitPrice
      ? Math.round(((compareAt - unitPrice) / compareAt) * 100)
      : product.discount_percent;

  const existingInCart = items.find(
    (i) => i.productId === product.id && i.variantLabel === activeVariant.label
  );

  const handleCardClick = () => {
    router.push(`/products/${product.slug}`);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image_url: product.image_url,
      variantLabel: activeVariant.label,
      unitPrice,
      compareAtPrice: compareAt,
      quantity: 1,
    });
  };

  const handleExpressBuy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!existingInCart) {
      addItemSilent({
        productId: product.id,
        slug: product.slug,
        title: product.title,
        image_url: product.image_url,
        variantLabel: activeVariant.label,
        unitPrice,
        compareAtPrice: compareAt,
        quantity: 1,
      });
    }
    setIsCartOpen(false);
    router.push("/checkout");
  };

  return (
    <article
      onClick={handleCardClick}
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8963e]/70 hover:shadow-[0_14px_34px_-12px_rgba(20,20,20,0.16)]"
    >
      <div className="relative aspect-square overflow-hidden bg-[#f8f6f2]">
        <Link
          href={`/products/${product.slug}`}
          onClick={(e) => e.stopPropagation()}
          className="block h-full w-full"
        >
          <Image
            src={product.image_url}
            alt={product.title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
            className={`object-cover transition-all duration-500 ${
              secondaryImage ? "group-hover:opacity-0 group-hover:scale-105" : "group-hover:scale-105"
            }`}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.title} alternate view`}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
              className="object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
            />
          )}
        </Link>

        {/* Left Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1 pointer-events-none">
          {discount > 0 && (
            <span className="rounded-md bg-[#c8963e] px-2 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-xs">
              {discount}% OFF
            </span>
          )}
          {product.is_bestseller && !compact && (
            <span className="rounded-md bg-[#141414]/90 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#f5c542] backdrop-blur-xs">
              Bestseller
            </span>
          )}
        </div>

        {/* Top-Right Action Stack: Wishlist + Quick View */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            aria-label="Toggle wishlist"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id, product.title);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-neutral-700 shadow-sm hover:scale-105 transition-transform cursor-pointer"
          >
            <Heart
              className={`h-3.5 w-3.5 ${isWishlisted ? "fill-rose-600 text-rose-600" : ""}`}
            />
          </button>

          <button
            type="button"
            aria-label={`Quick view ${product.title}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#141414]/90 text-white shadow-sm opacity-95 sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[#c8963e] transition-all cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div className="space-y-2">
          <div>
            <Link
              href={`/products/${product.slug}`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3
                className={`font-semibold text-[#141414] group-hover:text-[#c8963e] line-clamp-2 transition-colors ${
                  compact ? "text-xs sm:text-sm leading-snug" : "text-sm leading-snug"
                }`}
              >
                {product.title}
              </h3>
            </Link>

            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-500">
              <span className="inline-flex items-center gap-0.5 font-semibold text-neutral-800">
                <Star className="h-3 w-3 fill-[#c8963e] text-[#c8963e]" />
                {Number(product.rating).toFixed(1)}
              </span>
              <span>({product.review_count})</span>
              <span>•</span>
              <span className="truncate">{activeVariant.label}</span>
            </div>
          </div>

          {/* Inline Pack Selector when variants > 1 */}
          {variants.length > 1 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {variants.slice(0, 3).map((variant, idx) => (
                <button
                  key={variant.label}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIdx(idx);
                  }}
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    idx === selectedIdx
                      ? "border-[#141414] bg-[#141414] text-[#f5c542]"
                      : "border-neutral-200 bg-[#faf8f4] text-neutral-700 hover:border-[#c8963e]"
                  }`}
                >
                  {variant.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-3 pt-2.5 border-t border-neutral-100 space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm sm:text-base font-bold text-[#141414]">
                {formatINR(unitPrice)}
              </span>
              {compareAt && compareAt > unitPrice && (
                <span className="text-[11px] text-neutral-400 line-through">
                  {formatINR(compareAt)}
                </span>
              )}
            </div>
            {discount > 0 && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                Save {discount}%
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {existingInCart ? (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex h-9 items-center justify-between rounded-xl border border-[#141414] bg-[#141414] px-1.5 text-white"
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateQty(product.id, activeVariant.label, existingInCart.quantity - 1);
                  }}
                  className="p-1 text-white/80 hover:text-[#f5c542] cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="text-[11px] font-bold text-[#f5c542]">
                  {existingInCart.quantity} in Bag
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={(e) => {
                    e.stopPropagation();
                    updateQty(product.id, activeVariant.label, existingInCart.quantity + 1);
                  }}
                  className="p-1 text-white/80 hover:text-[#f5c542] cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleQuickAdd}
                className="flex h-9 items-center justify-center gap-1 rounded-xl border border-[#141414] bg-[#141414] px-2 text-[11px] font-bold text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add to Bag
              </button>
            )}

            <button
              type="button"
              onClick={handleExpressBuy}
              className="group/buy flex h-9 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#c8963e] via-[#dfa948] to-[#f5c542] px-2.5 text-[11px] font-extrabold text-[#141414] shadow-[0_6px_16px_-4px_rgba(200,150,62,0.55)] hover:shadow-[0_8px_20px_-4px_rgba(200,150,62,0.75)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
              title="Instant Checkout"
            >
              <span>Buy Now</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/buy:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
