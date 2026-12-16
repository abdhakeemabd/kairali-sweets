"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Plus,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";

import { KsLogo } from "@/components/ks-logo";
import { Input } from "@/components/ui/input";
import { useStore } from "@/context/store-context";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import { cn, formatINR } from "@/lib/utils";

export function Header() {
  const { totalCount, wishlist, setIsCartOpen, addItem, user } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [shopMenuOpen, setShopMenuOpen] = useState(false);

  const featuredQuickPicks = useMemo(
    () => FALLBACK_PRODUCTS.filter((p) => p.is_bestseller).slice(0, 3),
    []
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return FALLBACK_PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category_name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md"
      onMouseLeave={() => setShopMenuOpen(false)}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + Compact Logo */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-1.5 text-neutral-800 hover:bg-neutral-100 lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2 group" aria-label="Kairali Sweets Home">
            <KsLogo className="h-10 w-10 transition-transform duration-200 group-hover:scale-105" />
            <span className="hidden sm:inline font-serif text-sm font-bold tracking-tight text-[#141414]">
              KAIRALI <span className="text-[#c8963e]">SWEETS</span>
            </span>
          </Link>
        </div>

        {/* Center: Clean 4-Item Navigation */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
          <Link
            href="/"
            className={cn(
              "py-1.5 text-xs font-semibold tracking-[0.09em] uppercase transition-colors",
              pathname === "/" ? "text-[#c8963e]" : "text-neutral-800 hover:text-[#c8963e]"
            )}
          >
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setShopMenuOpen(true)}
          >
            <Link
              href="/shop"
              className={cn(
                "inline-flex items-center gap-1 py-1.5 text-xs font-semibold tracking-[0.09em] uppercase transition-colors",
                pathname.startsWith("/shop") || pathname.startsWith("/collections")
                  ? "text-[#c8963e]"
                  : "text-neutral-800 hover:text-[#c8963e]"
              )}
            >
              Shop
              <ChevronDown className="h-3.5 w-3.5 opacity-70" />
            </Link>
          </div>

          <Link
            href="/collections/assorted-boxes"
            className={cn(
              "py-1.5 text-xs font-semibold tracking-[0.09em] uppercase transition-colors",
              pathname.includes("assorted-boxes")
                ? "text-[#c8963e]"
                : "text-neutral-800 hover:text-[#c8963e]"
            )}
          >
            Assorted Boxes
          </Link>

          <Link
            href="/contact"
            className={cn(
              "py-1.5 text-xs font-semibold tracking-[0.09em] uppercase transition-colors",
              pathname === "/contact" ? "text-[#c8963e]" : "text-neutral-800 hover:text-[#c8963e]"
            )}
          >
            Contact
          </Link>
        </nav>

        {/* Right: Minimal Utility Icons */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-label="Search sweets"
            onClick={() => {
              setShopMenuOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            className="p-1.5 text-neutral-800 hover:text-[#c8963e] transition-colors cursor-pointer"
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          <Link
            href="/account"
            aria-label="Account"
            title={user ? `Account (${user.username})` : "Account"}
            className="hidden sm:inline-flex p-1.5 text-neutral-800 hover:text-[#c8963e] transition-colors"
          >
            <User className="h-5 w-5" />
          </Link>

          <Link
            href="/shop?wishlist=1"
            aria-label="Wishlist"
            className="relative p-1.5 text-neutral-800 hover:text-[#c8963e] transition-colors"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -right-1 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c8963e] px-1 text-[10px] font-bold text-[#141414]">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="Open shopping cart"
            onClick={() => setIsCartOpen(true)}
            className="relative p-1.5 text-neutral-800 hover:text-[#c8963e] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalCount > 0 && (
              <span className="absolute -right-1 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#141414] px-1 text-[10px] font-bold text-[#f5c542]">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compact Shop Collections Dropdown */}
      {shopMenuOpen && (
        <div
          className="hidden lg:block border-t border-neutral-200 bg-white shadow-lg"
          onMouseEnter={() => setShopMenuOpen(true)}
        >
          <div className="mx-auto max-w-6xl px-6 py-5 grid grid-cols-12 gap-6 items-start">
            <div className="col-span-4 space-y-1.5 border-r border-neutral-200 pr-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c8963e] mb-2">
                Collections
              </p>
              <div className="grid grid-cols-1 gap-1 text-xs font-medium text-neutral-800">
                {FALLBACK_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/collections/${cat.slug}`}
                    onClick={() => setShopMenuOpen(false)}
                    className="flex items-center justify-between rounded-md px-2 py-1 hover:bg-[#faf6ee] hover:text-[#c8963e] transition-colors"
                  >
                    <span>{cat.name}</span>
                    <ArrowRight className="h-3 w-3 opacity-60" />
                  </Link>
                ))}
                <Link
                  href="/#custom-box"
                  onClick={() => setShopMenuOpen(false)}
                  className="px-2 pt-1 text-xs font-bold text-[#c8963e] hover:underline"
                >
                  Build a Custom Gift Box →
                </Link>
              </div>
            </div>

            <div className="col-span-8 grid grid-cols-3 gap-4">
              {featuredQuickPicks.map((prod) => (
                <div
                  key={prod.id}
                  className="group rounded-xl border border-neutral-200 bg-[#faf8f4] p-2.5 hover:border-[#c8963e] hover:bg-white transition-all"
                >
                  <Link
                    href={`/products/${prod.slug}`}
                    onClick={() => setShopMenuOpen(false)}
                    className="block relative aspect-[4/3] overflow-hidden rounded-lg bg-white"
                  >
                    <Image
                      src={prod.image_url}
                      alt={prod.title}
                      fill
                      sizes="18vw"
                      className="object-cover"
                    />
                  </Link>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${prod.slug}`}
                        onClick={() => setShopMenuOpen(false)}
                        className="block truncate text-xs font-bold text-[#141414] hover:text-[#c8963e]"
                      >
                        {prod.title}
                      </Link>
                      <span className="text-[11px] font-semibold text-neutral-600">
                        {formatINR(Number(prod.price))}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addItem({
                          productId: prod.id,
                          slug: prod.slug,
                          title: prod.title,
                          image_url: prod.image_url,
                          variantLabel: prod.weight_label,
                          unitPrice: Number(prod.price),
                          compareAtPrice: prod.compare_at_price
                            ? Number(prod.compare_at_price)
                            : undefined,
                          quantity: 1,
                        });
                        setShopMenuOpen(false);
                      }}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#141414] text-white hover:bg-[#c8963e] cursor-pointer"
                      aria-label={`Add ${prod.title} to bag`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact Search Bar */}
      {searchOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-3.5 shadow-lg">
          <div className="mx-auto max-w-2xl space-y-3">
            <form onSubmit={handleSearch} autoComplete="off" className="flex items-center gap-2">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search halwas, gift boxes, and snacks"
                autoFocus
              />
              <button
                type="submit"
                className="h-10 shrink-0 rounded-xl bg-[#141414] px-4 text-xs font-bold text-white hover:bg-[#c8963e] transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {searchResults.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-[#faf8f4] p-2"
                  >
                    <Link
                      href={`/products/${prod.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-white"
                    >
                      <Image src={prod.image_url} alt={prod.title} fill className="object-cover" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${prod.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="block truncate text-xs font-bold text-[#141414] hover:text-[#c8963e]"
                      >
                        {prod.title}
                      </Link>
                      <span className="text-[11px] font-semibold text-neutral-600">
                        {formatINR(Number(prod.price))}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addItem({
                          productId: prod.id,
                          slug: prod.slug,
                          title: prod.title,
                          image_url: prod.image_url,
                          variantLabel: prod.weight_label,
                          unitPrice: Number(prod.price),
                          compareAtPrice: prod.compare_at_price
                            ? Number(prod.compare_at_price)
                            : undefined,
                          quantity: 1,
                        });
                        setSearchOpen(false);
                      }}
                      className="rounded bg-[#141414] px-2 py-1 text-[10px] font-bold text-white hover:bg-[#c8963e] cursor-pointer"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compact Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-3 lg:hidden">
          <nav className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#faf8f4] px-3 py-2 text-neutral-800"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#faf8f4] px-3 py-2 text-neutral-800"
            >
              Shop All
            </Link>
            <Link
              href="/collections/assorted-boxes"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#faf8f4] px-3 py-2 text-neutral-800"
            >
              Assorted Boxes
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#faf8f4] px-3 py-2 text-neutral-800"
            >
              Contact
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#faf8f4] px-3 py-2 text-neutral-800"
            >
              Account
            </Link>
            <Link
              href="/corporate-gifting"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#faf8f4] px-3 py-2 text-neutral-800"
            >
              Bulk Gifting
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
