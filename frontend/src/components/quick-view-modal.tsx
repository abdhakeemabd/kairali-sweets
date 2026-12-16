"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Leaf,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";

import { useStore } from "@/context/store-context";
import type { ProductVariant } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addItem, addItemSilent, setIsCartOpen } =
    useStore();
  const router = useRouter();

  const variants: ProductVariant[] = quickViewProduct
    ? quickViewProduct.variants && quickViewProduct.variants.length > 0
      ? quickViewProduct.variants
      : [
          {
            label: quickViewProduct.weight_label,
            price: Number(quickViewProduct.price),
            compare_at_price: quickViewProduct.compare_at_price
              ? Number(quickViewProduct.compare_at_price)
              : undefined,
          },
        ]
    : [];

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [qty, setQty] = useState(1);
  const [pincode, setPincode] = useState("");
  const [pincodeNote, setPincodeNote] = useState<string | null>(null);

  useEffect(() => {
    if (!quickViewProduct) return;
    const defaultVariant =
      quickViewProduct.variants && quickViewProduct.variants.length > 0
        ? quickViewProduct.variants[0]
        : {
            label: quickViewProduct.weight_label,
            price: Number(quickViewProduct.price),
            compare_at_price: quickViewProduct.compare_at_price
              ? Number(quickViewProduct.compare_at_price)
              : undefined,
          };
    setSelectedVariant(defaultVariant);
    setSelectedImage(quickViewProduct.image_url);
    setQty(1);
    setPincodeNote(null);
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQuickViewProduct(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct || !selectedVariant) return null;

  const gallery =
    quickViewProduct.gallery_urls && quickViewProduct.gallery_urls.length > 0
      ? quickViewProduct.gallery_urls
      : [quickViewProduct.image_url];

  const discount =
    selectedVariant.compare_at_price && selectedVariant.compare_at_price > selectedVariant.price
      ? Math.round(
          ((selectedVariant.compare_at_price - selectedVariant.price) /
            selectedVariant.compare_at_price) *
            100
        )
      : 0;

  const handleAdd = () => {
    addItem({
      productId: quickViewProduct.id,
      slug: quickViewProduct.slug,
      title: quickViewProduct.title,
      image_url: quickViewProduct.image_url,
      variantLabel: selectedVariant.label,
      unitPrice: Number(selectedVariant.price),
      compareAtPrice: selectedVariant.compare_at_price,
      quantity: qty,
    });
    setQuickViewProduct(null);
  };

  const handleBuyNow = () => {
    addItemSilent({
      productId: quickViewProduct.id,
      slug: quickViewProduct.slug,
      title: quickViewProduct.title,
      image_url: quickViewProduct.image_url,
      variantLabel: selectedVariant.label,
      unitPrice: Number(selectedVariant.price),
      compareAtPrice: selectedVariant.compare_at_price,
      quantity: qty,
    });
    setQuickViewProduct(null);
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      setPincodeNote("Enter a valid 6-digit Indian pincode.");
      return;
    }
    if (/^(67|68|69)/.test(clean)) {
      setPincodeNote("Kerala Express Eligible: Same-day / Next-day delivery.");
    } else {
      setPincodeNote("Pan-India Air Dispatch: Estimated delivery in 2–4 business days.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={quickViewProduct.title}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#c8963e]/35 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close quick view"
          onClick={() => setQuickViewProduct(null)}
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white/95 text-neutral-800 hover:bg-[#141414] hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-12">
          {/* Gallery Side */}
          <div className="md:col-span-5 bg-[#faf8f4] p-4 flex flex-col gap-3 border-b md:border-b-0 md:border-r border-neutral-200">
            <div className="relative aspect-square overflow-hidden rounded-xl bg-white border border-neutral-200">
              <Image
                src={selectedImage || quickViewProduct.image_url}
                alt={quickViewProduct.title}
                fill
                className="object-cover"
              />
              {discount > 0 && (
                <span className="absolute left-2.5 top-2.5 rounded-md bg-[#c8963e] px-2 py-0.5 text-[11px] font-bold text-white">
                  {discount}% OFF
                </span>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.slice(0, 4).map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer ${
                      selectedImage === img
                        ? "border-[#c8963e]"
                        : "border-neutral-200 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt={quickViewProduct.title} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Quick Purchase Side */}
          <div className="md:col-span-7 p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c8963e]">
                {quickViewProduct.category_name}
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#141414] leading-snug pr-8">
                {quickViewProduct.title}
              </h2>
              <p className="mt-1 text-xs text-neutral-600 line-clamp-2">
                {quickViewProduct.subtitle}
              </p>
              <div className="mt-2 flex items-center gap-2.5 text-xs">
                <span className="inline-flex items-center gap-1 rounded bg-[#faf6ee] border border-[#c8963e]/30 px-2 py-0.5 font-bold text-[#141414]">
                  <Star className="h-3 w-3 fill-[#c8963e] text-[#c8963e]" />
                  {Number(quickViewProduct.rating).toFixed(1)}
                </span>
                <span className="text-neutral-500">
                  {quickViewProduct.review_count} Verified Reviews
                </span>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5 border-y border-neutral-200 py-3">
              <span className="text-2xl font-bold text-[#141414]">
                {formatINR(Number(selectedVariant.price))}
              </span>
              {selectedVariant.compare_at_price &&
                selectedVariant.compare_at_price > selectedVariant.price && (
                  <span className="text-sm text-neutral-400 line-through">
                    {formatINR(selectedVariant.compare_at_price)}
                  </span>
                )}
              <span className="ml-auto text-[11px] text-neutral-500">Tax incl.</span>
            </div>

            {/* Variants */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
                Pack Weight: <span className="text-[#c8963e]">{selectedVariant.label}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      selectedVariant.label === v.label
                        ? "border-[#141414] bg-[#141414] text-white"
                        : "border-neutral-300 bg-white text-neutral-800 hover:border-[#c8963e]"
                    }`}
                  >
                    {v.label} • {formatINR(v.price)}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex h-10 items-center rounded-lg border border-neutral-300 bg-white px-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-1.5 text-neutral-700 hover:text-[#c8963e] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-7 text-center text-xs font-bold">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="p-1.5 text-neutral-700 hover:text-[#c8963e] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#141414] px-4 text-xs font-bold text-white hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-[#f5c542]" />
                  Add to Bag • {formatINR(Number(selectedVariant.price) * qty)}
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#c8963e] px-4 text-xs font-bold text-[#141414] hover:bg-[#f5c542] transition-colors cursor-pointer"
              >
                <span>Instant Buy Now</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Express Pincode Checker */}
            <form onSubmit={checkPincode} autoComplete="off" className="rounded-xl bg-[#faf8f4] border border-neutral-200 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#c8963e] shrink-0" />
                <input
                  autoComplete="off"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit delivery pincode"
                  className="w-full bg-transparent text-xs outline-none placeholder:text-neutral-400"
                />
                <button
                  type="submit"
                  className="text-[11px] font-bold text-[#c8963e] hover:underline shrink-0 cursor-pointer"
                >
                  Check
                </button>
              </div>
              {pincodeNote && (
                <p className="text-[11px] font-medium text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  {pincodeNote}
                </p>
              )}
            </form>

            <div className="flex items-center justify-between pt-1 text-[11px] text-neutral-500">
              <span className="inline-flex items-center gap-1">
                <Leaf className="h-3.5 w-3.5 text-[#c8963e]" /> Pure Coconut Oil
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-[#c8963e]" /> Brass Uruli Batch
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#c8963e]" /> Zero Maida
              </span>
            </div>

            <Link
              href={`/products/${quickViewProduct.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#141414] hover:text-[#c8963e]"
            >
              View Full Ingredients &amp; Reviews <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
