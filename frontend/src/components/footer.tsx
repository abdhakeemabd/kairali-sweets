"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from "lucide-react";

import { KsLogo } from "@/components/ks-logo";
import { useStore } from "@/context/store-context";
import { subscribeNewsletter } from "@/lib/api";

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/kairalisweets/", icon: Instagram },
  { label: "Facebook", href: "https://facebook.com", icon: Facebook },
  { label: "YouTube", href: "https://youtube.com", icon: Youtube },
  { label: "WhatsApp", href: "https://wa.me/919847024800", icon: MessageCircle },
];

export function Footer() {
  const { user } = useStore();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      await subscribeNewsletter(email.trim());
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <footer className="bg-[#f7f5f0] text-neutral-800 border-t border-neutral-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: Logo + Follow Us right below Logo */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <KsLogo className="h-11 w-11" />
              <div>
                <p className="font-serif text-lg font-bold tracking-tight text-[#141414]">
                  KAIRALI SWEETS
                </p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#c8963e] font-semibold">
                  Kozhikode Heritage • Est. 1968
                </p>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed max-w-xs">
              Artisanal Kozhikoden halwa &amp; Kerala delicacies crafted in pure coconut oil
              and palm jaggery with zero preservatives.
            </p>

            {/* Follow Us directly below logo */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#141414]">
                Follow Us
              </p>
              <div className="flex items-center gap-2">
                {SOCIAL_LINKS.map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.label}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white text-[#141414] hover:border-[#c8963e] hover:bg-[#c8963e] hover:text-white transition-colors"
                  >
                    <soc.icon className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-neutral-600">
              <Award className="h-3.5 w-3.5 text-[#c8963e]" />
              FSSAI Lic No. 11326012000489
            </div>
          </div>

          {/* Column 2: Shop & Support */}
          <div className="grid grid-cols-2 gap-6 text-xs sm:text-sm">
            <div>
              <h3 className="font-semibold text-[#141414] mb-3.5">Shop</h3>
              <ul className="space-y-2.5 text-neutral-600">
                <li>
                  <Link href="/shop" className="hover:text-[#c8963e]">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/collections/assorted-boxes" className="hover:text-[#c8963e]">
                    Assorted Boxes
                  </Link>
                </li>
                <li>
                  <Link href="/collections/regional-halwas" className="hover:text-[#c8963e]">
                    Regional Halwas
                  </Link>
                </li>
                <li>
                  <Link href="/collections/fruit-halwas" className="hover:text-[#c8963e]">
                    Fruit Halwas
                  </Link>
                </li>
                <li>
                  <Link href="/collections/snacks-items" className="hover:text-[#c8963e]">
                    Snacks Items
                  </Link>
                </li>
                <li>
                  <Link href="/collections/unbeatable-deals" className="hover:text-[#c8963e]">
                    Unbeatable Deals
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#141414] mb-3.5">Support</h3>
              <ul className="space-y-2.5 text-neutral-600">
                {user && !user.is_staff && (
                  <li>
                    <Link href="/track-order" className="hover:text-[#c8963e]">
                      Track Order
                    </Link>
                  </li>
                )}
                <li>
                  <Link href="/corporate-gifting" className="hover:text-[#c8963e]">
                    Corporate Gifting
                  </Link>
                </li>
                <li>
                  <Link href="/our-story" className="hover:text-[#c8963e]">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#c8963e]">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-[#c8963e]">
                    My Account
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Column 3: Contact + Newsletter */}
          <div className="space-y-4">
            <h3 className="text-xs sm:text-sm font-semibold text-[#141414]">
              Contact &amp; Newsletter
            </h3>
            <div className="space-y-1.5 text-xs text-neutral-600">
              <p className="flex items-start gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#c8963e] shrink-0 mt-0.5" />
                Sweet Meat Street (SM Street), Kozhikode, Kerala 673001
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#c8963e] shrink-0" />
                +91 495 272 4800
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#c8963e] shrink-0" />
                namaskaram@kairalisweets.in
              </p>
            </div>

            <form onSubmit={handleSubscribe} autoComplete="off" className="flex gap-2 pt-1">
              <input
                type="email"
                required
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#c8963e]"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="rounded-md bg-[#141414] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c8963e] transition-colors cursor-pointer"
              >
                {status === "loading" ? "..." : "Join"}
              </button>
            </form>
            {status === "done" && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#141414]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#c8963e]" />
                Subscribed! Use code KAIRALI10 at checkout.
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-neutral-200 pt-6 text-xs text-neutral-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Kairali Sweets. All rights reserved.</p>
          <p>Handcrafted in Kozhikode, Kerala • Pan-India Express Delivery</p>
        </div>
      </div>
    </footer>
  );
}
