"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Leaf,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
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
  const { addItem, setIsCartOpen, showToast, token, getPurchasedOrderNumberForProduct } = useStore();
  const router = useRouter();
  const verifiedOrderNumber = getPurchasedOrderNumberForProduct(product.id);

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

  const cleanGallery = Array.from(
    new Set(
      (product.gallery_urls && product.gallery_urls.length > 0
        ? product.gallery_urls
        : [product.image_url]
      )
        .map((u) => u.trim())
        .filter(Boolean)
    )
  );
  const extraShowcase =
    product.category_slug === "snacks-items"
      ? ["/images/kairali/categories/snacks.png", "/images/kairali/brand/hero_banner.jpeg"]
      : ["/images/kairali/categories/box-halwa.jpeg", "/images/kairali/brand/hero_banner.jpeg"];
  const gallery = Array.from(
    new Set(cleanGallery.length > 1 ? cleanGallery : [...cleanGallery, ...extraShowcase])
  );

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const selectedImage = gallery[activeImgIdx] || gallery[0];
  const [fancyboxOpen, setFancyboxOpen] = useState(false);
  const [fancyboxZoomed, setFancyboxZoomed] = useState(false);
  const thumbTrackRef = useRef<HTMLDivElement>(null);
  const thumbBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(variants[0]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setActiveImgIdx(0);
    setFancyboxOpen(false);
    setFancyboxZoomed(false);
  }, [product.id]);

  useEffect(() => {
    const activeThumb = thumbBtnRefs.current[activeImgIdx];
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
    }
  }, [activeImgIdx]);

  const scrollThumbnails = (dir: -1 | 1) => {
    const track = thumbTrackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * Math.max(220, track.clientWidth * 0.75), behavior: "smooth" });
  };

  useEffect(() => {
    if (!fancyboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFancyboxOpen(false);
        setFancyboxZoomed(false);
      } else if (e.key === "ArrowRight") {
        setFancyboxZoomed(false);
        setActiveImgIdx((prev) => (prev + 1) % gallery.length);
      } else if (e.key === "ArrowLeft") {
        setFancyboxZoomed(false);
        setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fancyboxOpen, gallery.length]);

  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<string | null>(null);

  const [reviews, setReviews] = useState<Review[]>(product.reviews || []);
  const [revName, setRevName] = useState("");
  const [revCity, setRevCity] = useState("");
  const [revTitle, setRevTitle] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyBar(window.scrollY > 420);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    if (!verifiedOrderNumber) return;
    setSubmittingReview(true);
    try {
      const created = await submitProductReview(
        product.slug,
        {
          author_name: revName,
          city: revCity,
          rating: revRating,
          title: revTitle,
          comment: revComment,
          order_number: verifiedOrderNumber,
        },
        token || undefined
      );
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
        {/* Left: Crisp Product Gallery + Fancybox Trigger */}
        <div className="lg:col-span-6 space-y-3 lg:sticky lg:top-24">
          <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-neutral-200 bg-[#faf8f4]">
            <button
              type="button"
              onClick={() => {
                setFancyboxZoomed(false);
                setFancyboxOpen(true);
              }}
              aria-label={`Open ${product.title} image in fullscreen Fancybox`}
              className="relative block h-full w-full cursor-zoom-in"
            >
              <Image
                src={selectedImage}
                alt={product.title}
                fill
                priority
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </button>

            {discount > 0 && (
              <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-md bg-[#c8963e] px-2.5 py-1 text-xs font-bold text-white shadow-xs">
                {discount}% OFF
              </span>
            )}
            {product.badge && (
              <span className="pointer-events-none absolute right-3.5 top-3.5 rounded-md bg-[#141414] px-2.5 py-1 text-xs font-semibold text-[#f5c542] shadow-xs">
                {product.badge}
              </span>
            )}

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous product image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#141414] shadow-md hover:bg-[#141414] hover:text-[#f5c542] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next product image"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImgIdx((prev) => (prev + 1) % gallery.length);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#141414] shadow-md hover:bg-[#141414] hover:text-[#f5c542] transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setFancyboxZoomed(false);
                setFancyboxOpen(true);
              }}
              aria-label="Zoom image"
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#141414]/85 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xs hover:bg-[#c8963e] hover:text-[#141414] transition-colors cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Zoom
            </button>
          </div>

          {/* Flipkart-Style Thumbnail Slider (4 items visible on desktop, arrows when 5+) */}
          <div className="relative group/thumbs">
            {gallery.length > 4 && (
              <button
                type="button"
                aria-label="Scroll thumbnails left"
                onClick={() => scrollThumbnails(-1)}
                className="absolute -left-2 top-1/2 z-10 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white/95 text-[#141414] shadow-md hover:border-[#c8963e] hover:bg-[#141414] hover:text-[#f5c542] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}

            <div
              ref={thumbTrackRef}
              className="flex gap-2.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
            >
              {gallery.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  ref={(el) => {
                    thumbBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  onMouseEnter={() => setActiveImgIdx(idx)}
                  onClick={() => setActiveImgIdx(idx)}
                  className={`relative shrink-0 aspect-square w-[calc((100%-30px)/4)] overflow-hidden rounded-xl border-2 bg-[#faf8f4] transition-all cursor-pointer ${
                    activeImgIdx === idx
                      ? "border-[#c8963e] ring-2 ring-[#c8963e]/30 opacity-100"
                      : "border-neutral-200 opacity-75 hover:opacity-100 hover:border-neutral-400"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`${product.title} view ${idx + 1}`}
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>

            {gallery.length > 4 && (
              <button
                type="button"
                aria-label="Scroll thumbnails right"
                onClick={() => scrollThumbnails(1)}
                className="absolute -right-2 top-1/2 z-10 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 bg-white/95 text-[#141414] shadow-md hover:border-[#c8963e] hover:bg-[#141414] hover:text-[#f5c542] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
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
              className="group/buy w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c8963e] via-[#dfa948] to-[#f5c542] px-5 text-sm font-extrabold text-[#141414] shadow-md hover:brightness-105 transition-all cursor-pointer"
            >
              <span>Buy It Now</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/buy:translate-x-0.5" />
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
            <form onSubmit={handlePincodeCheck} autoComplete="off" className="flex gap-2">
              <Input
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit delivery pincode"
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
        <div className={verifiedOrderNumber ? "lg:col-span-7 space-y-4" : "lg:col-span-12 space-y-4"}>
          <h2 className="text-2xl font-bold text-neutral-950">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-neutral-500">
              No reviews yet for {product.title}.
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

        {verifiedOrderNumber && (
          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              autoComplete="off"
              className="rounded-xl border border-neutral-200 bg-white p-6 space-y-3.5"
            >
              <h3 className="text-lg font-bold text-neutral-950">Write a Review</h3>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  required
                  placeholder="Enter your name"
                  value={revName}
                  onChange={(e) => setRevName(e.target.value)}
                />
                <Input
                  placeholder="Enter your city"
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
                placeholder="Enter review title"
                value={revTitle}
                onChange={(e) => setRevTitle(e.target.value)}
              />
              <Textarea
                required
                placeholder="Enter review comments"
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
        )}
      </section>

      {fancyboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} gallery lightbox`}
          className="fixed inset-0 z-50 flex flex-col bg-black/92 text-white backdrop-blur-sm"
          onClick={() => {
            setFancyboxOpen(false);
            setFancyboxZoomed(false);
          }}
        >
          {/* Top Bar */}
          <div
            className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{product.title}</p>
              <p className="text-xs text-[#f5c542]">
                Image {activeImgIdx + 1} of {gallery.length}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={fancyboxZoomed ? "Zoom out" : "Zoom in"}
                onClick={() => setFancyboxZoomed((z) => !z)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:border-[#c8963e] hover:text-[#f5c542] cursor-pointer"
              >
                {fancyboxZoomed ? (
                  <ZoomOut className="h-4 w-4" />
                ) : (
                  <ZoomIn className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                aria-label="Close Fancybox"
                onClick={() => {
                  setFancyboxOpen(false);
                  setFancyboxZoomed(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-[#c8963e] hover:text-[#141414] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Lightbox Stage */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-hidden p-4 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {gallery.length > 1 && (
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => {
                  setFancyboxZoomed(false);
                  setActiveImgIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
                }}
                className="z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white hover:border-[#c8963e] hover:bg-[#c8963e] hover:text-[#141414] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div
              onClick={() => setFancyboxZoomed((z) => !z)}
              className={`relative mx-3 h-full max-h-[70vh] w-full max-w-4xl overflow-hidden rounded-2xl transition-transform duration-300 ${
                fancyboxZoomed ? "scale-150 cursor-zoom-out" : "scale-100 cursor-zoom-in"
              }`}
            >
              <Image
                src={selectedImage}
                alt={`${product.title} fullscreen view ${activeImgIdx + 1}`}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            {gallery.length > 1 && (
              <button
                type="button"
                aria-label="Next image"
                onClick={() => {
                  setFancyboxZoomed(false);
                  setActiveImgIdx((prev) => (prev + 1) % gallery.length);
                }}
                className="z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white hover:border-[#c8963e] hover:bg-[#c8963e] hover:text-[#141414] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Strip */}
          <div
            className="flex items-center justify-center gap-2.5 overflow-x-auto border-t border-white/10 px-4 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            {gallery.map((img, idx) => (
              <button
                key={`fb-${img}-${idx}`}
                type="button"
                onClick={() => {
                  setFancyboxZoomed(false);
                  setActiveImgIdx(idx);
                }}
                className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                  activeImgIdx === idx
                    ? "border-[#f5c542] opacity-100 scale-105"
                    : "border-white/20 opacity-55 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.title} thumbnail ${idx + 1}`}
                  fill
                  sizes="60px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {showStickyBar && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#c8963e]/40 bg-[#141414]/95 px-4 py-3 text-white shadow-[0_-10px_30px_rgba(0,0,0,0.3)] backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#c8963e]/40">
                <Image src={product.image_url} alt={product.title} fill className="object-cover" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs sm:text-sm font-bold text-white">
                  {product.title}
                </p>
                <p className="text-[11px] text-[#f5c542] font-semibold">
                  {selectedVariant.label} • {formatINR(Number(selectedVariant.price) * qty)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white hover:border-[#c8963e] cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-[#f5c542]" />
                <span className="hidden sm:inline">Add to Bag</span>
                <span className="sm:hidden">Add</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="group/buy inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#c8963e] via-[#dfa948] to-[#f5c542] px-4 text-xs font-extrabold text-[#141414] hover:brightness-105 transition-all cursor-pointer"
              >
                <span>Buy Now</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/buy:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
