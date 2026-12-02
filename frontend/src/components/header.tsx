"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from "lucide-react";

import { KsLogo } from "@/components/ks-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "HOME" },
  { href: "/shop", label: "ALL PRODUCT" },
  { href: "/collections/assorted-boxes", label: "ASSORTED BOX" },
  { href: "/collections/snacks-items", label: "SNACKS ITEMS" },
  { href: "/contact", label: "CONTACT" },
];

export function Header() {
  const { totalCount, wishlist, setIsCartOpen, user } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu + KS Monogram */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-neutral-800 hover:bg-neutral-100 lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 group" aria-label="Kairali Sweets Home">
            <KsLogo className="h-12 w-12 transition-transform duration-200 group-hover:scale-105" />
          </Link>
        </div>

        {/* Center: Clean Uppercase Navigation matching screenshot */}
        <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative py-1.5 text-[12px] font-semibold tracking-[0.09em] uppercase transition-colors",
                  isActive
                    ? "text-neutral-950"
                    : "text-neutral-700 hover:text-neutral-950"
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-neutral-950" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Minimalist Icon Row (Search, Account, Wishlist, Cart) */}
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            aria-label="Search sweets"
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-1.5 text-neutral-800 hover:text-black transition-colors cursor-pointer"
          >
            <Search className="h-[21px] w-[21px]" strokeWidth={1.6} />
          </button>

          <Link
            href="/account"
            aria-label="Account"
            title="My Account"
            className="p-1.5 text-neutral-800 hover:text-black transition-colors"
          >
            <User className="h-[21px] w-[21px]" strokeWidth={1.6} />
          </Link>

          <Link
            href="/shop?wishlist=1"
            aria-label="Wishlist"
            className="relative p-1.5 text-neutral-800 hover:text-black transition-colors"
          >
            <Heart className="h-[21px] w-[21px]" strokeWidth={1.6} />
            <span className="absolute -right-1 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-bold text-white">
              {wishlist.length}
            </span>
          </Link>

          <button
            type="button"
            aria-label="Open shopping cart"
            onClick={() => setIsCartOpen(true)}
            className="relative p-1.5 text-neutral-800 hover:text-black transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-[21px] w-[21px]" strokeWidth={1.6} />
            <span className="absolute -right-1.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-neutral-950 px-1 text-[10px] font-bold text-white">
              {totalCount}
            </span>
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-3">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl items-center gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Kozhikoden Black Halwa, Assorted Box, Banana Chips..."
              autoFocus
            />
            <Button type="submit">Search</Button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-xs font-semibold tracking-wider uppercase text-neutral-800 hover:bg-neutral-100"
              >
                {link.label}
              </Link>
            ))}
            <div className="my-1 border-t border-neutral-200" />
            {user && !user.is_staff && (
              <Link
                href="/track-order"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-xs font-semibold tracking-wider uppercase text-neutral-700 hover:bg-neutral-100"
              >
                Track Order
              </Link>
            )}
            <Link
              href="/corporate-gifting"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-semibold tracking-wider uppercase text-neutral-700 hover:bg-neutral-100"
            >
              Corporate Gifting
            </Link>
            <Link
              href="/account"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-xs font-semibold tracking-wider uppercase text-neutral-700 hover:bg-neutral-100"
            >
              My Account
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
