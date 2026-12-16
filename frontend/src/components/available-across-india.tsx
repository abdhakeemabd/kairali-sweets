"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe2,
  MapPin,
  PackageCheck,
  Truck,
} from "lucide-react";

const PAN_INDIA_CITIES = [
  "Kochi",
  "Kozhikode",
  "Thiruvananthapuram",
  "Bengaluru",
  "Chennai",
  "Hyderabad",
  "Mumbai",
  "Pune",
  "Delhi NCR",
  "Ahmedabad",
  "Kolkata",
];

export function AvailableAcrossIndia() {
  const [pincode, setPincode] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const checkDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      setStatusMsg("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    if (/^(67|68|69)/.test(clean)) {
      setStatusMsg("Kerala Express Eligible: Same-day or next-day dispatch from Kozhikode.");
    } else {
      setStatusMsg("Pan-India Air Express Eligible: Delivered fresh in 2–5 business days.");
    }
  };

  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,#3b2b14_0%,#1c1710_48%,#141414_100%)] border-y-2 border-[#c8963e]/50 py-14 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Highlight Header + Instant Pincode Checker */}
        <div className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c8963e]/60 bg-[#c8963e]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5c542]">
              <Globe2 className="h-3.5 w-3.5 text-[#c8963e]" />
              Pan-India Express Network • 19,000+ Pincodes
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight uppercase">
              Available Across <span className="font-serif italic text-[#c8963e] normal-case">India</span>
            </h2>

            <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
              Fresh morning batches crafted in Kozhikode’s Sweet Meat Street, vacuum-sealed for peak gloss and air-shipped safely to doorsteps across 28 Indian states.
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {PAN_INDIA_CITIES.map((city) => (
                <span
                  key={city}
                  className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-white/85"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#c8963e]/45 bg-white text-[#141414] p-5 sm:p-6 shadow-2xl space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c8963e]">
                  Check Pin Code Delivery Speed
                </p>
                <span className="rounded-full bg-[#faf6ee] border border-[#c8963e]/40 px-2.5 py-0.5 text-[10px] font-bold text-[#141414]">
                  Free Ship ₹799+
                </span>
              </div>

              <form onSubmit={checkDelivery} autoComplete="off" className="flex gap-2">
                <div className="relative flex-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#c8963e]" />
                  <input
                    autoComplete="off"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit pincode"
                    className="h-11 w-full rounded-xl border border-neutral-300 bg-[#faf8f4] pl-9 pr-3 text-sm text-[#141414] placeholder:text-neutral-400 focus:border-[#c8963e] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-11 rounded-xl bg-[#141414] px-5 text-xs font-bold text-white hover:bg-[#c8963e] hover:text-[#141414] transition-colors cursor-pointer shrink-0"
                >
                  Check
                </button>
              </form>

              {statusMsg && (
                <p className="flex items-start gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{statusMsg}</span>
                </p>
              )}

              <Link
                href="/shop"
                className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#c8963e] text-xs font-bold text-[#141414] hover:bg-[#f5c542] transition-colors"
              >
                Order Anywhere in India
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Express Fulfillment Pillars */}
        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          <div className="flex items-center gap-3.5 rounded-2xl border border-[#c8963e]/30 bg-white/[0.06] p-4 backdrop-blur-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c8963e] text-[#141414]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">Same / Next-Day in Kerala</p>
              <p className="text-[11px] text-white/75">
                Fresh morning uruli dispatch straight from Kozhikode
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[#c8963e]/30 bg-white/[0.06] p-4 backdrop-blur-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c8963e] text-[#141414]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">
                2–5 Days Air Express Pan-India
              </p>
              <p className="text-[11px] text-white/75">
                Free shipping across all states on orders above ₹799
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[#c8963e]/30 bg-white/[0.06] p-4 backdrop-blur-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c8963e] text-[#141414]">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">Tamper-Proof Vacuum Seal</p>
              <p className="text-[11px] text-white/75">
                Hygienic cushioned trays protect gloss &amp; aroma
              </p>
            </div>
          </div>
        </div>

        {/* Marketplace Bar */}
        <div className="flex flex-wrap items-center justify-center gap-6 border-t border-white/15 pt-5 text-xs sm:gap-10">
          <span className="font-medium text-white/70">Also Available Pan-India On:</span>
          {["Amazon", "Flipkart", "Blinkit", "Swiggy Instamart", "BigBasket"].map((brand) => (
            <span
              key={brand}
              className="font-serif text-sm sm:text-base font-bold tracking-tight text-[#f5c542]"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
