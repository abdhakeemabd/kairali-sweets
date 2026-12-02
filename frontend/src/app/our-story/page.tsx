import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame, Leaf, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Our Story — Six Centuries of Kozhikoden Halwa Heritage",
  description:
    "Discover how Kairali Sweets brings Kozhikode's iconic Mittai Theruvu brass-uruli halwa tradition to modern India with pure coconut oil and zero preservatives.",
};

export default function OurStoryPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#141414] text-white py-12 border-b border-[#c8963e]/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#c8963e]">
            Since 1968 • Kozhikode, Kerala
          </p>
          <h1 className="mt-1.5 text-3xl font-bold sm:text-4xl">
            A <span className="font-serif italic text-[#c8963e]">Tradition</span> Worth Protecting
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-950 leading-snug">
              From Sweet Meat Street to Celebratory Tables Across India.
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              In Kozhikode, halwa isn’t just a sweet — it’s coastal history. When Arab traders
              exchanged culinary traditions along Malabar’s spice coast centuries ago, local
              halwais transformed the recipe using Kerala’s cold-pressed coconut oil, palm jaggery,
              and tropical fruits.
            </p>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              At Kairali Sweets, we preserve that slow six-hour brass uruli craft while elevating
              purity and gifting design for a new generation: zero maida, zero refined palm oil,
              and zero chemical preservatives.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-md bg-[#c8963e] px-6 py-3 text-sm font-bold text-white hover:bg-[#b58430] transition-colors"
            >
              Taste Our Heritage
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-neutral-200 shadow-sm">
              <Image
                src="/images/kairali/brand/hero_banner.jpeg"
                alt="Kairali Sweets Kozhikoden Halwa Craftsmanship"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Leaf,
              title: "Clean-Label Promise",
              desc: "We never use refined wheat flour (maida) or cheap palmolein. Every tray starts with pure Malabar coconut oil or A2 cow ghee.",
            },
            {
              icon: Flame,
              title: "6-Hour Slow Stirring",
              desc: "Heavy-bottomed brass urulis distribute heat evenly, caramelising palm jaggery into a glossy, non-sticky, melt-in-mouth cube.",
            },
            {
              icon: Sparkles,
              title: "24+ Signature Flavors",
              desc: "Alongside Black Jaggery and Tender Coconut, our kitchen crafts modern editions like Pistachio Kunafa and Alphonso Mango.",
            },
          ].map((card) => (
            <div key={card.title} className="rounded-xl border border-neutral-200 bg-[#fafafa] p-6">
              <card.icon className="h-5 w-5 text-[#c8963e] mb-3" />
              <h3 className="text-base font-bold text-neutral-950">{card.title}</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {card.desc}
              </p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
