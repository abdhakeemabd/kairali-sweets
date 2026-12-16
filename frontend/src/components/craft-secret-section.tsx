"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, Flame, Leaf, PackageCheck, ShieldCheck, Sparkles } from "lucide-react";

const PILLARS = [
  {
    id: "coconut-oil",
    icon: Leaf,
    title: "100% Cold-Pressed Coconut Oil & Ghee",
    desc: "Crafted exclusively with pure Kerala cold-pressed coconut oil and clarified cow ghee — never cheap palm oil or refined vegetable fats.",
    badge: "Clean Fats",
  },
  {
    id: "jaggery",
    icon: Sparkles,
    title: "Unrefined Malabar Palm Jaggery",
    desc: "Natural mineral-rich sweetness balanced with cardamom, hand-pulled to create Kozhikode's deep obsidian caramel sheen.",
    badge: "Rich Jaggery",
  },
  {
    id: "uruli",
    icon: Flame,
    title: "6-Hour Brass Uruli Slow Cook",
    desc: "Stirred patiently with teak paddles over low embers in traditional heavy brass urulis until every slice holds a glossy, melt-in-mouth bounce.",
    badge: "SM Street Craft",
  },
  {
    id: "clean-label",
    icon: ShieldCheck,
    title: "Zero Maida, Zero Preservatives",
    desc: "Made using wholesome whole-wheat extract, tapioca starch, fresh fruit pulps, and hand-roasted cashews — zero synthetic thickeners.",
    badge: "Purity Promise",
  },
  {
    id: "flavors",
    icon: Award,
    title: "24+ Signature Kozhikoden Flavors",
    desc: "From Omani Black and Tender Coconut to viral Pistachio Kunafa, Blueberry, and Green Chilli — every box balances heritage and surprise.",
    badge: "Flavor Craft",
  },
  {
    id: "packaging",
    icon: PackageCheck,
    title: "Vacuum-Sealed Gift-Ready Boxes",
    desc: "Hygienically sealed immediately after cooling to preserve texture for weeks, cushioned for safe express shipping anywhere in India.",
    badge: "Gift Ready",
  },
];

export function CraftSecretSection() {
  const [activeId, setActiveId] = useState(PILLARS[0].id);
  const activePillar = PILLARS.find((p) => p.id === activeId) || PILLARS[0];

  return (
    <section className="border-y border-neutral-200 bg-[#faf8f4] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c8963e]">
            The Secret Inside Every Slice
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#141414]">
            Why Kairali Halwa Tastes <span className="font-serif italic text-[#c8963e]">Unmistakable</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-neutral-600">
            Select any craft pillar below to see how we protect the 1968 Sweet Meat Street standard.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-center">
          {/* Left 3 Pillars */}
          <div className="lg:col-span-4 space-y-3">
            {PILLARS.slice(0, 3).map((pillar) => {
              const selected = pillar.id === activeId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActiveId(pillar.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    selected
                      ? "border-[#141414] bg-[#141414] text-white shadow-lg"
                      : "border-neutral-200 bg-white text-[#141414] hover:border-[#c8963e]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        selected ? "bg-[#c8963e] text-[#141414]" : "bg-[#faf6ee] text-[#c8963e]"
                      }`}
                    >
                      <pillar.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-bold">{pillar.title}</p>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          selected ? "text-white/80" : "text-neutral-600"
                        }`}
                      >
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center Product Showcase */}
          <div className="lg:col-span-4">
            <div className="relative overflow-hidden rounded-3xl border-2 border-[#c8963e]/45 bg-[#141414] p-3 shadow-2xl">
              <div className="relative aspect-square overflow-hidden rounded-2xl">
                <Image
                  src="/images/kairali/products/24-variety-premium-kozhikoden-halwa-box.jpg"
                  alt="Kairali Sweets 24 Variety Premium Halwa Craft"
                  fill
                  sizes="(max-width: 1024px) 90vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                <div className="absolute left-3.5 top-3.5 rounded-full bg-[#141414]/85 border border-[#c8963e]/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#f5c542] backdrop-blur-xs">
                  {activePillar.badge}
                </div>
                <div className="absolute inset-x-4 bottom-4 space-y-2 text-white">
                  <p className="font-serif text-lg font-bold leading-snug">
                    {activePillar.title}
                  </p>
                  <Link
                    href="/products/24-variety-premium-kozhikoden-halwa-box"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8963e] px-3.5 py-2 text-xs font-bold text-[#141414] hover:bg-[#f5c542] transition-colors"
                  >
                    Order 24-Flavor Collector Box
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right 3 Pillars */}
          <div className="lg:col-span-4 space-y-3">
            {PILLARS.slice(3, 6).map((pillar) => {
              const selected = pillar.id === activeId;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActiveId(pillar.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    selected
                      ? "border-[#141414] bg-[#141414] text-white shadow-lg"
                      : "border-neutral-200 bg-white text-[#141414] hover:border-[#c8963e]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        selected ? "bg-[#c8963e] text-[#141414]" : "bg-[#faf6ee] text-[#c8963e]"
                      }`}
                    >
                      <pillar.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-bold">{pillar.title}</p>
                      <p
                        className={`mt-1 text-xs leading-relaxed ${
                          selected ? "text-white/80" : "text-neutral-600"
                        }`}
                      >
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
