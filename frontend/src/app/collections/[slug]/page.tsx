import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { getCategories, getProducts } from "@/lib/api";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return { title: "Collection Not Found" };

  return {
    title: category.seo_title || `${category.name} | Kairali Sweets`,
    description: category.seo_description || category.description,
    alternates: { canonical: `${SITE_URL}/collections/${category.slug}` },
    openGraph: {
      title: category.seo_title || category.name,
      description: category.seo_description || category.description,
      images: category.image_url ? [category.image_url] : undefined,
    },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ category: slug }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${SITE_URL}/collections/${category.slug}`,
      },
    ],
  };

  return (
    <div className="bg-white">
      <JsonLd data={breadcrumbSchema} />

      <section className="bg-[radial-gradient(ellipse_at_right,#362814_0%,#1c1812_55%,#141414_100%)] border-b border-[#c8963e]/30 text-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-3 text-xs text-white/70 flex items-center gap-2">
            <Link href="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-white">Shop</Link>
            <span>/</span>
            <span className="text-[#f5c542] font-semibold">{category.name}</span>
          </nav>
          <h1 className="text-3xl font-bold sm:text-4xl">{category.name}</h1>
          <p className="mt-2 max-w-2xl text-xs sm:text-sm text-white/80">
            {category.description}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
