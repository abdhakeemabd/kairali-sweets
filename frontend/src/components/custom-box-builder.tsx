"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Gift, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";

import { useStore } from "@/context/store-context";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const BOX_TIERS = [
  { count: 3, label: "3-Pack Mini Tasting", discountText: "Use KAIRALI10 for 10% OFF" },
  { count: 6, label: "6-Pack Family Box", discountText: "Unlocks Free Shipping + KAIRALI10" },
  { count: 8, label: "8-Pack Royal Feast", discountText: "Use FESTIVE15 for 15% OFF on ₹1,499+" },
] as const;

export function CustomBoxBuilder({ products }: { products: Product[] }) {
  const { addItemSilent, setIsCartOpen, setAppliedCouponCode, showToast } = useStore();
  const router = useRouter();

  const candidates = useMemo(
    () =>
      products
        .filter((p) => p.category_slug !== "assorted-boxes")
        .slice(0, 8),
    [products]
  );

  const [targetCount, setTargetCount] = useState<number>(6);
  const [selectedCounts, setSelectedCounts] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    if (candidates[0]) initial[candidates[0].id] = 1;
    if (candidates[1]) initial[candidates[1].id] = 1;
    return initial;
  });

  const totalSelected = Object.values(selectedCounts).reduce((acc, q) => acc + q, 0);

  const selectedEntries = useMemo(
    () =>
      candidates
        .filter((p) => (selectedCounts[p.id] || 0) > 0)
        .map((p) => ({ product: p, qty: selectedCounts[p.id] || 0 })),
    [candidates, selectedCounts]
  );

  const boxSubtotal = selectedEntries.reduce(
    (acc, entry) => acc + Number(entry.product.price) * entry.qty,
    0
  );

  const adjust = (id: number, delta: number) => {
    setSelectedCounts((prev) => {
      const nextQty = Math.max(0, Math.min(4, (prev[id] || 0) + delta));
      const next = { ...prev, [id]: nextQty };
      if (nextQty === 0) delete next[id];
      return next;
    });
  };

  const commitToBag = (goCheckout: boolean) => {
    if (selectedEntries.length === 0) {
      showToast("Pick at least 1 flavor to build your custom Kairali box.");
      return;
    }
    selectedEntries.forEach(({ product, qty }) => {
      addItemSilent({
        productId: product.id,
        slug: product.slug,
        title: product.title,
        image_url: product.image_url,
        variantLabel: product.weight_label,
        unitPrice: Number(product.price),
        compareAtPrice: product.compare_at_price
          ? Number(product.compare_at_price)
          : undefined,
        quantity: qty,
      });
    });

    if (boxSubtotal >= 1499) {
      setAppliedCouponCode("FESTIVE15");
    } else if (totalSelected >= 3) {
      setAppliedCouponCode("KAIRALI10");
    }

    showToast(`Added ${totalSelected} custom box items to your bag!`);
    if (goCheckout) {
      setIsCartOpen(false);
      router.push("/checkout");
    } else {
      setIsCartOpen(true);
    }
  };

  return (
    <section
      id="custom-box"
      className="bg-[radial-gradient(ellipse_at_top,#2a2113_0%,#181511_55%,#141414_100%)] border-y border-[#c8963e]/35 py-14 text-white"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#f5c542] inline-flex items-center gap-1.5">
              <Gift className="h-3.5 w-3.5" /> Personalized Halwa &amp; Snacks Assortment
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Build Your <span className="font-serif italic text-[#c8963e]">Custom Gift Box</span>
            </h2>
            <p className="text-xs sm:text-sm text-white/75 max-w-2xl">
              Mix &amp; match authentic Kozhikoden flavors and Kerala chips into one personalized order — with automatic savings applied at checkout.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {BOX_TIERS.map((tier) => (
              <button
                key={tier.count}
                type="button"
                onClick={() => setTargetCount(tier.count)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                  targetCount === tier.count
                    ? "bg-[#c8963e] text-[#141414] border-[#c8963e]"
                    : "bg-white/5 text-white/85 border-white/20 hover:border-[#c8963e]"
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Flavor Selector Grid */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {candidates.map((prod) => {
              const count = selectedCounts[prod.id] || 0;
              return (
                <div
                  key={prod.id}
                  className={`flex flex-col rounded-xl border p-2.5 transition-all ${
                    count > 0
                      ? "border-[#c8963e] bg-white/10 shadow-lg shadow-black/30"
                      : "border-white/15 bg-white/[0.04] hover:border-white/35"
                  }`}
                >
                  <div className="relative aspect-square overflow-hidden rounded-lg bg-black/30">
                    <Image
                      src={prod.image_url}
                      alt={prod.title}
                      fill
                      sizes="(max-width: 768px) 45vw, 18vw"
                      className="object-cover"
                    />
                    {count > 0 && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#c8963e] text-[#141414] text-xs font-bold shadow">
                        {count}
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-white line-clamp-1">{prod.title}</p>
                      <p className="text-[11px] text-white/65">
                        {prod.weight_label} •{" "}
                        <span className="text-[#f5c542] font-semibold">
                          {formatINR(Number(prod.price))}
                        </span>
                      </p>
                    </div>

                    {count > 0 ? (
                      <div className="flex h-8 items-center justify-between rounded-lg bg-[#c8963e] px-2 text-[#141414]">
                        <button
                          type="button"
                          aria-label={`Remove one ${prod.title}`}
                          onClick={() => adjust(prod.id, -1)}
                          className="p-1 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-xs font-bold">{count}</span>
                        <button
                          type="button"
                          aria-label={`Add another ${prod.title}`}
                          onClick={() => adjust(prod.id, 1)}
                          className="p-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => adjust(prod.id, 1)}
                        className="flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-white/25 bg-white/10 text-xs font-semibold text-white hover:bg-[#c8963e] hover:border-[#c8963e] hover:text-[#141414] transition-colors cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Select
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Live Box Summary */}
          <div className="lg:col-span-4 rounded-2xl border border-[#c8963e]/40 bg-white text-[#141414] p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c8963e]">
                  Your Custom Assortment
                </p>
                <h3 className="font-serif text-lg font-bold">
                  {totalSelected} / {targetCount} Packs Selected
                </h3>
              </div>
              <span className="rounded-full bg-[#faf6ee] border border-[#c8963e]/40 px-2.5 py-1 text-xs font-bold text-[#141414]">
                {totalSelected >= targetCount ? "Ready!" : `${Math.max(0, targetCount - totalSelected)} left`}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
              <div
                className="h-full bg-[#c8963e] transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((totalSelected / targetCount) * 100))}%`,
                }}
              />
            </div>

            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {selectedEntries.length === 0 ? (
                <p className="text-xs text-neutral-500 py-4 text-center">
                  Tap &ldquo;+ Select&rdquo; on any flavor card to start filling your custom box.
                </p>
              ) : (
                selectedEntries.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between text-xs border-b border-neutral-100 pb-1.5"
                  >
                    <span className="font-medium text-neutral-800 line-clamp-1 pr-2">
                      {qty} × {product.title}
                    </span>
                    <span className="font-bold text-[#141414] shrink-0">
                      {formatINR(Number(product.price) * qty)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-xl bg-[#faf8f4] border border-neutral-200 p-3 space-y-1 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-700">
                {boxSubtotal >= 1499 ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> FESTIVE15 (15% OFF) + Free Shipping Ready!
                  </>
                ) : totalSelected >= 3 ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#c8963e]" /> KAIRALI10 (10% OFF) Ready!
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#c8963e]" /> Pick 3+ packs to auto-apply
                    KAIRALI10
                  </>
                )}
              </div>
              <div className="flex justify-between pt-1 text-sm font-bold text-[#141414]">
                <span>Custom Box Value</span>
                <span>{formatINR(boxSubtotal)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => commitToBag(false)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#141414] px-4 text-xs font-bold text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4 text-[#f5c542]" />
                Add Custom Box to Bag
              </button>
              <button
                type="button"
                onClick={() => commitToBag(true)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#c8963e] px-4 text-xs font-bold text-[#141414] hover:bg-[#f5c542] transition-colors cursor-pointer"
              >
                <span>Add &amp; Express Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
