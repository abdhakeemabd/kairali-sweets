import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { JsonLd } from "@/components/json-ld";

export const metadata: Metadata = {
  title: "Contact & Flagship Store",
  description:
    "Visit Kairali Sweets on Sweet Meat Street, Kozhikode or reach our customer care team for orders, bulk gifting, and pan-India delivery support.",
};

export default function ContactPage() {
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "Bakery",
    name: "Kairali Sweets",
    telephone: "+91-495-272-4800",
    email: "namaskaram@kairalisweets.in",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Sweet Meat Street (SM Street)",
      addressLocality: "Kozhikode",
      addressRegion: "Kerala",
      postalCode: "673001",
      addressCountry: "IN",
    },
    openingHours: "Mo-Su 09:00-21:30",
  };

  return (
    <div className="bg-white">
      <JsonLd data={localBusinessSchema} />

      <section className="bg-[radial-gradient(ellipse_at_right,#362814_0%,#1c1812_55%,#141414_100%)] border-b border-[#c8963e]/30 text-white py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f5c542]">
            Visit or Reach Us
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Contact Kairali Sweets</h1>
          <p className="mt-1.5 text-xs sm:text-sm text-white/80">
            Questions about orders, wholesale partnerships, or custom wedding hampers? We’re open daily.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-7 space-y-4">
          <h2 className="text-xl font-bold text-neutral-950">Kozhikode Flagship Kitchen</h2>
          <p className="flex items-start gap-3 text-sm text-neutral-600">
            <MapPin className="h-5 w-5 text-[#c8963e] shrink-0 mt-0.5" />
            <span>
              42/180 Heritage Arcade, Sweet Meat Street (Mittai Theruvu), Kozhikode, Kerala 673001
            </span>
          </p>
          <p className="flex items-center gap-3 text-sm text-neutral-600">
            <Clock className="h-5 w-5 text-[#c8963e] shrink-0" />
            Open Daily: 9:00 AM – 9:30 PM IST
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-7 space-y-4">
          <h2 className="text-xl font-bold text-neutral-950">Customer &amp; Gifting Desk</h2>
          <p className="flex items-center gap-3 text-sm text-neutral-600">
            <Phone className="h-5 w-5 text-[#c8963e] shrink-0" />
            +91 495 272 4800 / +91 98470 24800
          </p>
          <p className="flex items-center gap-3 text-sm text-neutral-600">
            <Mail className="h-5 w-5 text-[#c8963e] shrink-0" />
            namaskaram@kairalisweets.in
          </p>
        </div>
      </div>
    </div>
  );
}
