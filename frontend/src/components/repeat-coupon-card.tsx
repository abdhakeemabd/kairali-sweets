"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Repeat, Sparkles } from "lucide-react";

import { useStore } from "@/context/store-context";

export function RepeatCouponCard() {
  const { setAppliedCouponCode, showToast } = useStore();
  const router = useRouter();

  const activateComebackCoupon = () => {
    setAppliedCouponCode("AGAIN20");
    showToast("VIP Repeat Coupon AGAIN20 (20% OFF) saved for your next order!");
    router.push("/shop");
  };

  return (
    <div className="rounded-2xl border border-[#c8963e]/50 bg-[#141414] p-6 text-left text-white space-y-3 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e]/20 border border-[#c8963e]/50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#f5c542]">
          <Sparkles className="h-3.5 w-3.5 text-[#c8963e]" />
          Unlocked Loyalty Reward
        </span>
        <span className="font-mono text-sm font-bold tracking-wider text-[#f5c542]">
          AGAIN20
        </span>
      </div>

      <div className="space-y-1">
        <h2 className="font-serif text-xl font-bold text-white">
          Enjoy <span className="text-[#c8963e]">20% OFF</span> Your Next Order!
        </h2>
        <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
          Thank you for ordering from Kairali Sweets. Use code{" "}
          <span className="font-mono font-bold text-[#f5c542]">AGAIN20</span> on your next box above
          ₹799 anytime — valid on all halwas, gift boxes, and Kerala snacks.
        </p>
      </div>

      <button
        type="button"
        onClick={activateComebackCoupon}
        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#c8963e] px-5 text-xs font-bold text-[#141414] hover:bg-[#f5c542] transition-colors cursor-pointer"
      >
        <Repeat className="h-4 w-4" />
        Activate AGAIN20 &amp; Shop Again
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
