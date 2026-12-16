"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Gift,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";

import { useStore } from "@/context/store-context";
import { FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import { formatINR } from "@/lib/utils";

const FESTIVE_TIER = 1499;

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    addItemSilent,
    updateQty,
    removeItem,
    subtotal,
    freeShippingThreshold,
    appliedCouponCode,
    setAppliedCouponCode,
    cartGiftNote,
    setCartGiftNote,
    showToast,
  } = useStore();

  const [couponDraft, setCouponDraft] = useState("");

  const upsells = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.productId));
    return FALLBACK_PRODUCTS.filter(
      (p) => !inCartIds.has(p.id) && (p.is_bestseller || p.category_slug === "snacks-items")
    ).slice(0, 4);
  }, [items]);

  if (!isCartOpen) return null;

  const remainingShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FESTIVE_TIER) * 100));

  const estimatedDiscount =
    appliedCouponCode === "AGAIN20" && subtotal >= 799
      ? Math.round(subtotal * 0.2)
      : appliedCouponCode === "FESTIVE15" && subtotal >= 1499
      ? Math.round(subtotal * 0.15)
      : appliedCouponCode === "FESTIVE150" && subtotal >= 999
      ? Math.min(150, subtotal)
      : appliedCouponCode === "KAIRALI10" && subtotal >= 499
      ? Math.round(subtotal * 0.1)
      : 0;

  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 69;
  const estimatedTotal = Math.max(0, subtotal - estimatedDiscount + shippingFee);

  const applyCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    const minByCode: Record<string, number> = {
      KAIRALI10: 499,
      AGAIN20: 799,
      FESTIVE150: 999,
      FESTIVE15: 1499,
    };
    const minRequired = minByCode[clean];
    if (minRequired && subtotal < minRequired) {
      showToast(`Add ${formatINR(minRequired - subtotal)} more to unlock ${clean}!`);
      return;
    }
    setAppliedCouponCode(clean);
    setCouponDraft(clean);
    showToast(`Applied ${clean}!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#faf8f4] shadow-2xl border-l border-[#c8963e]/30">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 bg-[#141414] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#f5c542]" />
            <div>
              <h2 className="font-serif text-lg font-bold leading-none">Your Mithai Bag</h2>
              <p className="mt-0.5 text-[11px] text-white/70">
                Fresh batch dispatch from Kozhikode
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setIsCartOpen(false)}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tiered Free Shipping & Bonus Milestone Bar */}
        <div className="border-b border-neutral-200 bg-white px-5 py-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#141414]">
            <Truck className="h-4 w-4 text-[#c8963e] shrink-0" />
            {subtotal >= FESTIVE_TIER ? (
              <span className="text-emerald-700">
                Free Express Shipping + 15% OFF FESTIVE15 Unlocked!
              </span>
            ) : remainingShipping === 0 ? (
              <span>
                Free Shipping Unlocked! Add {formatINR(FESTIVE_TIER - subtotal)} for 15% OFF
                (FESTIVE15)
              </span>
            ) : (
              <span>Add {formatINR(remainingShipping)} more for FREE Express Shipping</span>
            )}
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full bg-gradient-to-r from-[#c8963e] to-[#f5c542] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-semibold text-neutral-500">
            <span>₹0</span>
            <span className={subtotal >= freeShippingThreshold ? "text-[#c8963e]" : ""}>
              ₹799 Free Ship
            </span>
            <span className={subtotal >= FESTIVE_TIER ? "text-emerald-700" : ""}>
              ₹1,499 Extra 15%
            </span>
          </div>
        </div>

        {/* Bag Items + Upsells */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-10">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white border border-neutral-200 mb-4">
                <ShoppingBag className="h-7 w-7 text-[#c8963e]" />
              </div>
              <p className="font-serif text-lg font-bold text-[#141414]">
                Your mithai bag is empty
              </p>
              <p className="mt-1 text-xs text-neutral-500 max-w-xs">
                Tap + Add below or explore our 24-variety Kozhikoden halwa box and Kerala chips.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#141414] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#c8963e] transition-colors"
              >
                Browse All Sweets <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantLabel}`}
                  className="flex gap-3 rounded-xl border border-neutral-200 bg-white p-3"
                >
                  <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-lg bg-[#faf8f4]">
                    <Image src={item.image_url} alt={item.title} fill className="object-cover" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="text-xs sm:text-sm font-bold text-[#141414] hover:text-[#c8963e] line-clamp-1"
                        >
                          {item.title}
                        </Link>
                        <p className="text-[11px] font-medium text-neutral-500">
                          Pack: {item.variantLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => removeItem(item.productId, item.variantLabel)}
                        className="text-neutral-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-[#faf8f4]">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQty(item.productId, item.variantLabel, item.quantity - 1)
                          }
                          className="px-2 py-1 hover:text-[#c8963e] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQty(item.productId, item.variantLabel, item.quantity + 1)
                          }
                          className="px-2 py-1 hover:text-[#c8963e] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#141414]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Complete Your Box Upsells */}
          {upsells.length > 0 && (
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c8963e] inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5" /> Complete Your Box
                </p>
              </div>
              <div className="space-y-2">
                {upsells.slice(0, 3).map((up) => (
                  <div
                    key={up.id}
                    className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white p-2"
                  >
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#faf8f4]">
                      <Image src={up.image_url} alt={up.title} fill className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#141414] line-clamp-1">{up.title}</p>
                      <p className="text-[11px] text-neutral-500">
                        {up.weight_label} •{" "}
                        <span className="font-bold text-[#141414]">
                          {formatINR(Number(up.price))}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addItemSilent({
                          productId: up.id,
                          slug: up.slug,
                          title: up.title,
                          image_url: up.image_url,
                          variantLabel: up.weight_label,
                          unitPrice: Number(up.price),
                          compareAtPrice: up.compare_at_price
                            ? Number(up.compare_at_price)
                            : undefined,
                          quantity: 1,
                        });
                        showToast(`Added ${up.title}`);
                      }}
                      className="rounded-lg bg-[#141414] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#c8963e] transition-colors cursor-pointer shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {items.length > 0 && (
            <>
              {/* Quick Coupon Chips & Input */}
              <div className="rounded-xl border border-neutral-200 bg-white p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#141414]">
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-[#c8963e]" /> Offers &amp; Coupons
                  </span>
                  {appliedCouponCode && (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCouponCode("");
                        setCouponDraft("");
                      }}
                      className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove ({appliedCouponCode})
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { code: "KAIRALI10", label: "KAIRALI10 (10% ₹499+)" },
                    { code: "FESTIVE150", label: "FESTIVE150 (₹150 ₹999+)" },
                    { code: "FESTIVE15", label: "FESTIVE15 (15% ₹1,499+)" },
                    { code: "AGAIN20", label: "AGAIN20 (20% Repeat)" },
                  ].map((cp) => (
                    <button
                      key={cp.code}
                      type="button"
                      onClick={() => applyCode(cp.code)}
                      className={`rounded-md border px-2 py-1 text-[10px] font-bold cursor-pointer ${
                        appliedCouponCode === cp.code
                          ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                          : "border-dashed border-[#c8963e] bg-[#faf6ee] text-[#141414]"
                      }`}
                    >
                      {cp.label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    autoComplete="off"
                    value={couponDraft}
                    onChange={(e) => setCouponDraft(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="flex-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#c8963e]"
                  />
                  <button
                    type="button"
                    onClick={() => applyCode(couponDraft)}
                    className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#c8963e] cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Optional Gift Note */}
              <div className="rounded-xl border border-neutral-200 bg-white p-3 space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#141414]">
                  <Gift className="h-3.5 w-3.5 text-[#c8963e]" /> Add Free Gift Message
                </label>
                <input
                  autoComplete="off"
                  value={cartGiftNote}
                  onChange={(e) => setCartGiftNote(e.target.value)}
                  placeholder="Enter gift message (optional)"
                  className="w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#c8963e]"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer Checkout Action */}
        {items.length > 0 && (
          <div className="border-t border-neutral-200 bg-white p-5 space-y-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.12)]">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-semibold text-[#141414]">{formatINR(subtotal)}</span>
              </div>
              {estimatedDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Offer ({appliedCouponCode})</span>
                  <span>-{formatINR(estimatedDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Express Pan-India Shipping</span>
                <span className="font-semibold text-[#141414]">
                  {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-100 pt-2 text-base font-bold text-[#141414]">
                <span>Estimated Total</span>
                <span>{formatINR(estimatedTotal)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#141414] px-5 text-sm font-bold text-white shadow-md hover:bg-[#c8963e] transition-colors"
            >
              <ShoppingBag className="h-4 w-4 text-[#f5c542]" />
              Express Checkout • {formatINR(estimatedTotal)}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="flex items-center justify-center gap-3 text-[11px] text-neutral-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#c8963e]" /> 100% Secure Online Pay
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#c8963e]" /> Fresh SM Street Batch
              </span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
