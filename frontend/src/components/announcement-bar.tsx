"use client";

import { ShieldCheck, Sparkles, Truck } from "lucide-react";

const MARQUEE_ITEMS = [
  { icon: Sparkles, text: "Trusted by 1.25 Lakh+ Customers Across India" },
  { icon: Truck, text: "Free Express Shipping on orders ₹799+ • Code KAIRALI10" },
  { icon: ShieldCheck, text: "100% Pure Coconut Oil • Zero Maida • Zero Palm Oil" },
];

export function AnnouncementBar() {
  return (
    <div className="bg-[#141414] text-white text-[11px] py-1.5 overflow-hidden border-b border-[#c8963e]/30">
      <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-2 tracking-wide font-medium">
            <item.icon className="h-3 w-3 text-[#c8963e]" />
            {item.text}
          </span>
        ))}
      </div>
    </div>
  );
}
