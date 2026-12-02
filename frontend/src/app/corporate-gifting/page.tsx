"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Sparkles } from "lucide-react";

import { createCorporateInquiry } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function CorporateGiftingPage() {
  const [form, setForm] = useState({
    name: "",
    company_name: "",
    email: "",
    phone: "",
    estimated_boxes: 50,
    occasion: "Corporate Festive Gifting",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await createCorporateInquiry(form);
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-[#141414] text-white py-10 border-b border-[#c8963e]/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c8963e]">
            B2B, Weddings &amp; Festive Concierge
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
            Gifts That Are <span className="font-serif italic text-[#c8963e]">Remembered</span>
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Partner with Kairali Sweets for bespoke corporate hampers, wedding favors,
              and Diwali/Onam team celebrations. We customize sleeves with your company logo
              and manage multi-city doorstep delivery across India.
            </p>

            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-neutral-200 shadow-sm">
              <Image
                src="/images/kairali/products/12-premium-varieties-of-authentic-kozhikoden-halwa.jpg"
                alt="Kairali Sweets Corporate Mithai Hamper"
                fill
                className="object-cover"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                "Minimum order: 25 boxes",
                "Custom logo sleeves & cards",
                "100% GST Tax Invoice",
                "30-day shelf life (zero preservatives)",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-800">
                  <CheckCircle2 className="h-4 w-4 text-[#c8963e] shrink-0" />
                  {item}
                </div>
              ))}
            </div>
          </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-jaggery">
                  Inquiry Received!
                </h2>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Thank you, {form.name}. Our gifting concierge will send a custom catalog and
                  volume quote to {form.email} within 4 business hours.
                </p>
                <Button onClick={() => setSubmitted(false)} variant="outline">
                  Submit Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-serif text-2xl font-bold text-jaggery">
                  Request a Bulk Quote
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="corp-name">Your Name *</Label>
                    <Input
                      id="corp-name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Priya Nair"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="corp-company">Company / Organization</Label>
                    <Input
                      id="corp-company"
                      value={form.company_name}
                      onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                      placeholder="Malabar Tech Pvt Ltd"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="corp-email">Work Email *</Label>
                    <Input
                      id="corp-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="priya@company.in"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="corp-phone">Phone / WhatsApp *</Label>
                    <Input
                      id="corp-phone"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98470 00000"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="corp-boxes">Estimated Boxes *</Label>
                    <Input
                      id="corp-boxes"
                      type="number"
                      min={10}
                      required
                      value={form.estimated_boxes}
                      onChange={(e) =>
                        setForm({ ...form, estimated_boxes: Number(e.target.value) || 25 })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="corp-occasion">Occasion</Label>
                    <Input
                      id="corp-occasion"
                      value={form.occasion}
                      onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                      placeholder="Diwali / Onam / Wedding"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="corp-msg">Customization & Delivery Notes</Label>
                  <Textarea
                    id="corp-msg"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Share preferred box size (6/12/24 varieties), branding needs, or target delivery dates..."
                  />
                </div>

                {error && <p className="text-xs font-medium text-destructive">{error}</p>}

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? "Sending Request..." : "Request Custom Quote"}
                </Button>
              </form>
            )}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
