"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Flame,
  Leaf,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";

import { useStore } from "@/context/store-context";
import { submitProductReview } from "@/lib/api";
import type { Product, ProductVariant, Review } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, setIsCartOpen, showToast } = useStore();
  const router = useRouter();

  const variants: ProductVariant[] =
    product.variants && product.variants.length > 0
      ? product.variants
      : [
          {
            label: product.weight_label,
            price: Number(product.price),
            compare_at_price: product.compare_at_price
              ? Number(product.compare_at_price)
              : undefined,
          },
        ];

  const gallery =
    product.gallery_urls && product.gallery_urls.length > 0
      ? product.gallery_urls
      : [product.image_url];

  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(variants[0]);
  const [qty, setQty] = useState(1);

  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);

  const [reviews, setReviews] = useState<Review[]>(product.reviews || []);
  const [revName, setRevName] = useState("");
  const [revCity, setRevCity] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image_url: product.image_url,
      variantLabel: selectedVariant.label,
      unitPrice: Number(selectedVariant.price),
      compareAtPrice: selectedVariant.compare_at_price,
      quantity: qty,
    });
  };

  const handleBuyNow = () => {
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      image_url: product.image_url,
      variantLabel: selectedVariant.label,
      unitPrice: Number(selectedVariant.price),
      compareAtPrice: selectedVariant.compare_at_price,
      quantity: qty,
    });
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      setPincodeResult("Please enter a valid 6-digit Indian pincode.");
      return;
    }
    if (clean.startsWith("67") || clean.startsWith("68") || clean.startsWith("69")) {
      setPincodeResult("Kerala Express Eligible: Same-day / Next-day delivery available!");
    } else {
      setPincodeResult("Pan-India Air Dispatch: Estimated delivery in 2–4 business days.");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const created = await submitProductReview(product.slug, {
        author_name: revName,
        city: revCity,
        rating: revRating,
        title: revTitle,
        comment: revComment,
      });
      setReviews((prev) => [created, ...prev]);
      setRevName("");
      setRevCity("");
      setRevTitle("");
      setRevComment("");
      showToast("Thank you! Your review has been published.");
    } catch {
      showToast("Could not post review right now. Check backend connection.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const discount =
    selectedVariant.compare_at_price && selectedVariant.compare_at_price > selectedVariant.price
      ? Math.round(
          ((selectedVariant.compare_at_price - selectedVariant.price) /
            selectedVariant.compare_at_price) *
            100
        )
      : 0;

  return (
    <div className="space-y-14">
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Left: Crisp Product Gallery */}
        <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
            <Image
              src={selectedImage}
              alt={product.title}
              fill
              priority
              className="object-cover"
            />
            {discount > 0 && (
              <span className="absolute left-3.5 top-3.5 rounded bg-[#c8963e] px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                -{discount}% OFF
              </span>
            )}
            {product.badge && (
              <span className="absolute right-3.5 top-3.5 rounded bg-[#141414] px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
                {product.badge}
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {gallery.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`relative h-20 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                    selectedImage === img
                      ? "border-[#c8963e]"
                      : "border-neutral-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={product.title} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: D2C Conversion Column */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#c8963e]">
              {product.category_name}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-neutral-950 sm:text-3xl leading-tight">
              {product.title}
            </h1>
            <p className="mt-1 text-sm text-neutral-600">{product.subtitle}</p>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 rounded bg-neutral-100 px-2.5 py-1 font-bold text-neutral-900">
                <Star className="h-3.5 w-3.5 fill-[#c8963e] text-[#c8963e]" />
                {Number(product.rating).toFixed(1)}
              </span>
              <span className="text-neutral-500">
                {product.review_count} Verified Reviews
              </span>
              <span className="font-semibold text-[#c8963e]">
                • In Stock ({product.stock} boxes ready)
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3 border-y border-neutral-200 py-4">
            <span className="text-3xl font-bold text-neutral-950">
              {formatINR(selectedVariant.price)}
            </span>
            {selectedVariant.compare_at_price &&
              selectedVariant.compare_at_price > selectedVariant.price && (
                <>
                  <span className="text-base text-neutral-400 line-through">
                    {formatINR(selectedVariant.compare_at_price)}
                  </span>
                  <span className="rounded bg-[#f5c542] px-2 py-0.5 text-xs font-bold text-neutral-950">
                    Save {discount}%
                  </span>
                </>
              )}
            <span className="ml-auto text-[11px] text-neutral-500">
              Inclusive of all taxes
            </span>
          </div>

          {/* Pack Weight Selector */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-700 mb-2">
              Pack Size: <span className="text-[#c8963e]">{selectedVariant.label}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setSelectedVariant(v)}
                  className={`rounded-lg border px-4 py-2 text-left transition-all cursor-pointer ${
                    selectedVariant.label === v.label
                      ? "border-[#141414] bg-[#141414] text-white"
                      : "border-neutral-300 bg-white text-neutral-900 hover:border-[#c8963e]"
                  }`}
                >
                  <p className="text-xs font-bold">{v.label}</p>
                  <p
                    className={`text-xs ${
                      selectedVariant.label === v.label ? "text-[#c8963e]" : "text-neutral-600"
                    }`}
                  >
                    {formatINR(v.price)}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-md border border-neutral-300 bg-white px-1.5">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-neutral-700 hover:text-[#c8963e] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-2 text-neutral-700 hover:text-[#c8963e] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[#141414] px-5 text-sm font-bold text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart — {formatINR(selectedVariant.price * qty)}
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md bg-[#c8963e] px-5 text-sm font-bold text-white hover:bg-[#b58430] transition-colors cursor-pointer"
            >
              <Zap className="h-4 w-4" />
              Buy It Now
            </button>
          </div>

          {/* Compact 4-Badge Purity Bar */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 border border-neutral-200 rounded-xl bg-[#fafafa] p-3 text-center">
            {[
              { icon: Leaf, label: "Pure Coconut Oil" },
              { icon: ShieldCheck, label: "Zero Preservatives" },
              { icon: Flame, label: "Brass Uruli Craft" },
              { icon: Truck, label: "Pan-India Express" },
            ].map((badge) => (
              <div key={badge.label} className="flex flex-col items-center gap-1 py-1">
                <badge.icon className="h-4 w-4 text-[#c8963e]" />
                <span className="text-[11px] font-semibold text-neutral-800">
                  {badge.label}
                </span>
              </div>
            ))}
          </div>

          {/* Highlights */}
          {product.highlights && product.highlights.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-neutral-200 bg-white p-4">
              {product.highlights.map((h) => (
                <p key={h} className="flex items-center gap-2 text-xs sm:text-sm text-neutral-800">
                  <CheckCircle2 className="h-4 w-4 text-[#c8963e] shrink-0" />
                  {h}
                </p>
              ))}
            </div>
          )}

          {/* Pincode Checker */}
          <div className="rounded-xl border border-neutral-200 bg-[#fafafa] p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-800 mb-2">
              <MapPin className="h-3.5 w-3.5 text-[#c8963e]" />
              Check Delivery Timeline
            </p>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode (e.g. 673001)"
                maxLength={6}
                className="rounded-md bg-white"
              />
              <button
                type="submit"
                className="rounded-md border border-neutral-300 bg-white px-4 text-xs font-bold text-neutral-900 hover:bg-neutral-100 cursor-pointer"
              >
                Check
              </button>
            </form>
            {pincodeResult && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#c8963e]">
                <Truck className="h-3.5 w-3.5" />
                {pincodeResult}
              </p>
            )}
          </div>

          <p className="text-sm text-neutral-600 leading-relaxed">{product.description}</p>

          {/* Details Accordion */}
          <Accordion
            type="single"
            collapsible
            defaultValue="ingredients"
            className="rounded-xl border border-neutral-200 bg-white px-4"
          >
            <AccordionItem value="ingredients">
              <AccordionTrigger>Pure Ingredients &amp; Craft</AccordionTrigger>
              <AccordionContent>{product.ingredients}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="shelf">
              <AccordionTrigger>Shelf Life &amp; Storage</AccordionTrigger>
              <AccordionContent>{product.shelf_life}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="allergens" className="border-b-0">
              <AccordionTrigger>Allergen &amp; Dietary Info</AccordionTrigger>
              <AccordionContent>{product.allergens}</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="border-t border-neutral-200 pt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-bold text-neutral-950">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Be the first to review {product.title}!
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-neutral-200 bg-[#fafafa] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-[#f5c542] text-[#f5c542]" />
                      ))}
                    </div>
                    <span className="text-xs text-neutral-500">{r.city || "India"}</span>
                  </div>
                  {r.title && (
                    <h3 className="mt-2 text-sm font-bold text-neutral-900">{r.title}</h3>
                  )}
                  <p className="mt-1 text-xs sm:text-sm text-neutral-600">{r.comment}</p>
                  <p className="mt-2 text-xs font-semibold text-neutral-800">— {r.author_name}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-xl border border-neutral-200 bg-white p-6 space-y-3.5"
          >
            <h3 className="text-lg font-bold text-neutral-950">Write a Review</h3>
            <div className="grid grid-cols-2 gap-3">
              <Input
                required
                placeholder="Your Name"
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
              />
              <Input
                placeholder="City (e.g. Kochi)"
                value={revCity}
                onChange={(e) => setRevCity(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              <span>Rating:</span>
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRevRating(num)}
                  className="cursor-pointer"
                >
                  <Star
                    className={`h-5 w-5 ${
                      num <= revRating ? "fill-[#f5c542] text-[#f5c542]" : "text-neutral-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <Input
              placeholder="Review headline"
              value={revTitle}
              onChange={(e) => setRevTitle(e.target.value)}
            />
            <Textarea
              required
              placeholder="Share how you liked the taste, freshness, and packaging..."
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full rounded-md bg-[#141414] py-2.5 text-sm font-bold text-white hover:bg-[#c8963e] transition-colors cursor-pointer"
            >
              {submittingReview ? "Publishing..." : "Submit Review"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
