import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { ProductDetailClient } from "@/components/product-detail-client";
import { getProductBySlug } from "@/lib/api";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.seo_title || `${product.title} | Kairali Sweets`,
    description: product.seo_description || product.description.slice(0, 155),
    keywords: product.seo_keywords?.split(",").map((k) => k.trim()),
    alternates: { canonical: `${SITE_URL}/products/${product.slug}` },
    openGraph: {
      title: product.seo_title || product.title,
      description: product.seo_description || product.subtitle,
      images: [{ url: product.image_url, alt: product.title }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: [`${SITE_URL}${product.image_url}`],
    description: product.description,
    brand: {
      "@type": "Brand",
      name: "Kairali Sweets",
    },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: "INR",
      price: Number(product.price),
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: Number(product.rating),
      reviewCount: product.review_count || 1,
    },
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <JsonLd data={productSchema} />

        <nav className="mb-6 text-xs text-neutral-500 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-[#c8963e]">Home</Link>
          <span>/</span>
          <Link href={`/collections/${product.category_slug}`} className="hover:text-[#c8963e]">
            {product.category_name}
          </Link>
          <span>/</span>
          <span className="text-neutral-900 font-semibold">{product.title}</span>
        </nav>

        <ProductDetailClient product={product} />

        {product.related_products && product.related_products.length > 0 && (
          <section className="mt-14 border-t border-neutral-200 pt-10">
            <h2 className="text-2xl font-bold text-neutral-950 mb-6">
              Customers Also <span className="font-serif italic text-[#c8963e]">Loved</span>
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {product.related_products.map((rel) => (
                <ProductCard key={rel.id} product={rel} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
