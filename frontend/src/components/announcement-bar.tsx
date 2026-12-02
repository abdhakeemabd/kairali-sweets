"use client";

import { ShieldCheck, Sparkles, Truck } from "lucide-react";

const ITEMS = [
  "Trusted by 1 Lakh+ Customers Across India",
  "Same day or next day delivery in Kerala",
  "All India delivery within 2 to 5 business days",
  "Free delivery on orders above ₹799 • Use code KAIRALI10",
];

export function AnnouncementBar() {
  return (
    <div className="bg-[#141414] text-white text-[11px] sm:text-xs py-2 overflow-hidden border-b border-[#c8963e]/30">
      <div className="animate-marquee flex items-center gap-12 whitespace-nowrap">
        {[...ITEMS, ...ITEMS].map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-2 tracking-wide font-medium">
            {idx % 3 === 0 ? (
              <Sparkles className="h-3.5 w-3.5 text-[#c8963e]" />
            ) : idx % 3 === 1 ? (
              <Truck className="h-3.5 w-3.5 text-[#c8963e]" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 text-[#c8963e]" />
            )}
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
