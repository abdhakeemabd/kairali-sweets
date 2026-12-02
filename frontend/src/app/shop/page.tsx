import type { Metadata } from "next";
import Link from "next/link";

import { ShopGrid } from "@/components/shop-grid";
import { getCategories, getProducts } from "@/lib/api";

export const metadata: Metadata = {
  title: "Shop All Artisanal Kozhikoden Halwas & Mithai",
  description:
    "Browse Kairali Sweets' full collection of 24-variety assorted boxes, Black Jaggery Halwa, Pistachio Kunafa Halwa, Tender Coconut Halwa, and festive hampers.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    tag?: string;
    search?: string;
    sort?: string;
    wishlist?: string;
  }>;
}) {
  const sp = await searchParams;
  const wishlistOnly = sp.wishlist === "1";

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      category: sp.category,
      tag: sp.tag,
      search: sp.search,
      sort: sp.sort,
    }),
  ]);

  return (
    <div className="bg-white">
      {/* Compact Logo-Matched Collection Header */}
      <section className="bg-[radial-gradient(ellipse_at_right,#362814_0%,#1c1812_55%,#141414_100%)] border-b border-[#c8963e]/30 text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f5c542]">
            Kairali Kitchen Catalog
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">
            {wishlistOnly
              ? "Your Saved Wishlist"
              : sp.search
              ? `Results for “${sp.search}”`
              : sp.tag === "deal"
              ? "Unbeatable Deals & Value Combos"
              : sp.tag === "bestseller"
              ? "Most Popular Bestsellers"
              : "All Artisanal Sweets & Snacks"}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-white/80 max-w-xl">
            Handcrafted in small batches in Kozhikode. Zero maida, zero palm oil, free express
            shipping above ₹799.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-5">
          <Link
            href="/shop"
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
              !sp.category && !sp.tag && !wishlistOnly
                ? "bg-[#141414] text-white border-[#141414]"
                : "bg-white text-neutral-700 border-neutral-300 hover:border-[#c8963e]"
            }`}
          >
            All Products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                sp.category === cat.slug
                  ? "bg-[#141414] text-white border-[#141414]"
                  : "bg-white text-neutral-700 border-neutral-300 hover:border-[#c8963e]"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-neutral-600">
            Showing <span className="font-bold text-neutral-950">{products.length}</span>{" "}
            items
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-neutral-500">Sort by:</span>
            {[
              { label: "Featured", value: "" },
              { label: "Price: Low to High", value: "price_asc" },
              { label: "Price: High to Low", value: "price_desc" },
              { label: "Top Rated", value: "rating" },
            ].map((opt) => {
              const params = new URLSearchParams();
              if (sp.category) params.set("category", sp.category);
              if (sp.tag) params.set("tag", sp.tag);
              if (sp.search) params.set("search", sp.search);
              if (opt.value) params.set("sort", opt.value);
              return (
                <Link
                  key={opt.label}
                  href={`/shop${params.toString() ? `?${params.toString()}` : ""}`}
                  className={`rounded-md px-3 py-1 border ${
                    (sp.sort || "") === opt.value
                      ? "bg-neutral-900 text-white border-neutral-900 font-semibold"
                      : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50"
                  }`}
                >
                  {opt.label}
                </Link>
              );
            })}
          </div>
        </div>

        <ShopGrid products={products} wishlistOnly={wishlistOnly} />
      </div>
    </div>
  );
}
