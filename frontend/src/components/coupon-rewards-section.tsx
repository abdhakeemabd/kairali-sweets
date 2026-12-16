"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Gift, Repeat, Sparkles, Tag } from "lucide-react";

import { useStore } from "@/context/store-context";

const COUPON_TIERS = [
  {
    code: "KAIRALI10",
    badge: "First & Anytime",
    headline: "10% OFF",
    requirement: "Min. order ₹499",
    desc: "Instant welcome savings on single halwas, snacks, and tasting packs.",
    cta: "Apply KAIRALI10",
    featured: false,
  },
  {
    code: "FESTIVE150",
    badge: "Gifting Favorite",
    headline: "Flat ₹150 OFF",
    requirement: "Min. order ₹999",
    desc: "Save flat ₹150 on 12-variety gift boxes and family celebration orders.",
    cta: "Apply FESTIVE150",
    featured: false,
  },
  {
    code: "FESTIVE15",
    badge: "Best Value Box",
    headline: "15% OFF",
    requirement: "Min. order ₹1,499",
    desc: "Unlock 15% off + Free Express Shipping on 24-variety collector boxes.",
    cta: "Apply FESTIVE15",
    featured: false,
  },
  {
    code: "AGAIN20",
    badge: "Repeat Customer VIP",
    headline: "20% OFF",
    requirement: "Next order ₹799+",
    desc: "Come back and reorder your favorite halwas anytime with 20% loyalty savings.",
    cta: "Unlock AGAIN20",
    featured: true,
  },
];

export function CouponRewardsSection() {
  const { appliedCouponCode, setAppliedCouponCode, items, setIsCartOpen, showToast } =
    useStore();
  const router = useRouter();

  const handleSelectCoupon = (code: string) => {
    setAppliedCouponCode(code);
    showToast(`Coupon ${code} activated for your bag & checkout!`);
    if (items.length > 0) {
      setIsCartOpen(true);
    } else {
      router.push("/shop");
    }
  };

  return (
    <section className="bg-[#faf8f4] border-b border-neutral-200 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c8963e] inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Exclusive Savings &amp; Repeat Rewards
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#141414]">
              Unlock Extra Savings &amp;{" "}
              <span className="font-serif italic text-[#c8963e]">Come Back for More</span>
            </h2>
          </div>
          <p className="text-xs text-neutral-600 max-w-sm">
            Tap any coupon once to activate it automatically for your shopping bag and checkout.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {COUPON_TIERS.map((tier) => {
            const isApplied = appliedCouponCode === tier.code;
            return (
              <div
                key={tier.code}
                className={`relative flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                  tier.featured
                    ? "border-[#c8963e] bg-[#141414] text-white shadow-lg"
                    : "border-neutral-200 bg-white text-[#141414] hover:border-[#c8963e]"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        tier.featured
                          ? "bg-[#c8963e] text-[#141414]"
                          : "bg-[#faf6ee] text-[#c8963e] border border-[#c8963e]/30"
                      }`}
                    >
                      {tier.featured ? (
                        <Repeat className="h-3 w-3" />
                      ) : (
                        <Gift className="h-3 w-3" />
                      )}
                      {tier.badge}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        tier.featured ? "text-white/75" : "text-neutral-500"
                      }`}
                    >
                      {tier.requirement}
                    </span>
                  </div>

                  <div>
                    <p
                      className={`text-2xl font-extrabold ${
                        tier.featured ? "text-[#f5c542]" : "text-[#141414]"
                      }`}
                    >
                      {tier.headline}
                    </p>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        tier.featured ? "text-white/80" : "text-neutral-600"
                      }`}
                    >
                      {tier.desc}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-dashed border-neutral-300/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 opacity-75">
                      <Tag className="h-3.5 w-3.5 text-[#c8963e]" /> Code:
                    </span>
                    <span
                      className={`font-mono font-bold tracking-wider ${
                        tier.featured ? "text-[#f5c542]" : "text-[#141414]"
                      }`}
                    >
                      {tier.code}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectCoupon(tier.code)}
                    className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      isApplied
                        ? "bg-emerald-600 text-white"
                        : tier.featured
                        ? "bg-[#c8963e] text-[#141414] hover:bg-[#f5c542]"
                        : "bg-[#141414] text-white hover:bg-[#c8963e]"
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Activated ({tier.code})
                      </>
                    ) : (
                      <>
                        {tier.cta}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
