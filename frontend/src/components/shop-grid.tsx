"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/context/store-context";
import type { Category, Product } from "@/lib/types";

type PriceBand = "all" | "under-350" | "350-800" | "800-plus";
type QuickTag = "all" | "bestseller" | "deal" | "festive";
type ClientSort = "default" | "price_asc" | "price_desc" | "rating";

const TAG_OPTIONS: { value: QuickTag; label: string }[] = [
  { value: "all", label: "All Tags" },
  { value: "bestseller", label: "Bestsellers" },
  { value: "deal", label: "On Offer" },
  { value: "festive", label: "Festive Picks" },
];

const PRICE_OPTIONS: { value: PriceBand; label: string }[] = [
  { value: "all", label: "All Prices" },
  { value: "under-350", label: "Under ₹350" },
  { value: "350-800", label: "₹350 – ₹800" },
  { value: "800-plus", label: "₹800+" },
];

const SORT_OPTIONS: { value: ClientSort; label: string }[] = [
  { value: "default", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export function ShopGrid({
  products,
  categories,
  wishlistOnly = false,
  showQuickFilters = true,
}: {
  products: Product[];
  categories?: Category[];
  wishlistOnly?: boolean;
  showQuickFilters?: boolean;
}) {
  const { wishlist } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceBand, setPriceBand] = useState<PriceBand>("all");
  const [quickTag, setQuickTag] = useState<QuickTag>("all");
  const [localSearch, setLocalSearch] = useState("");
  const [clientSort, setClientSort] = useState<ClientSort>("default");

  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filterSearch, setFilterSearch] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterPanelOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setFilterPanelOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterPanelOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [filterPanelOpen]);

  const availableCategories = useMemo(() => {
    if (categories && categories.length > 0) return categories;
    const seen = new Map<string, string>();
    products.forEach((p) => {
      if (!seen.has(p.category_slug)) seen.set(p.category_slug, p.category_name);
    });
    return Array.from(seen.entries()).map(([slug, name], idx) => ({
      id: idx + 1,
      name,
      slug,
    }));
  }, [categories, products]);

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (priceBand !== "all" ? 1 : 0) +
    (quickTag !== "all" ? 1 : 0) +
    (clientSort !== "default" ? 1 : 0) +
    (localSearch.trim() !== "" ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory("all");
    setPriceBand("all");
    setQuickTag("all");
    setLocalSearch("");
    setClientSort("default");
    setFilterSearch("");
  };

  const filteredFilterGroups = useMemo(() => {
    const q = filterSearch.trim().toLowerCase();
    const match = (label: string) => !q || label.toLowerCase().includes(q);
    return {
      categories: availableCategories.filter((c) => match(c.name)),
      tags: TAG_OPTIONS.filter((t) => t.value !== "all" && match(t.label)),
      prices: PRICE_OPTIONS.filter((p) => p.value !== "all" && match(p.label)),
      sorts: SORT_OPTIONS.filter((s) => s.value !== "default" && match(s.label)),
    };
  }, [filterSearch, availableCategories]);

  const visible = useMemo(() => {
    let list = wishlistOnly
      ? products.filter((p) => wishlist.includes(p.id))
      : products;

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category_slug === selectedCategory);
    }

    if (localSearch.trim()) {
      const q = localSearch.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q)
      );
    }

    if (priceBand !== "all") {
      list = list.filter((p) => {
        const price = Number(p.price);
        if (priceBand === "under-350") return price < 350;
        if (priceBand === "350-800") return price >= 350 && price <= 800;
        return price > 800;
      });
    }

    if (quickTag !== "all") {
      list = list.filter((p) => {
        if (quickTag === "bestseller") return p.is_bestseller;
        if (quickTag === "deal") return p.is_deal || p.discount_percent > 0;
        return p.is_festive;
      });
    }

    if (clientSort === "price_asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (clientSort === "price_desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (clientSort === "rating") {
      return [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    }
    return list;
  }, [
    products,
    wishlistOnly,
    wishlist,
    selectedCategory,
    localSearch,
    priceBand,
    quickTag,
    clientSort,
  ]);

  return (
    <div className="space-y-6">
      {showQuickFilters && !wishlistOnly && products.length > 0 && (
        <div className="rounded-2xl border border-border bg-[#faf8f4] p-4 space-y-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Left: Product Search + Searchable Filter Finder */}
            <div className="flex flex-1 flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search products"
                  className="pl-9 h-10 bg-white"
                />
              </div>

              {/* Searchable Filter Popover Trigger */}
              <div className="relative" ref={panelRef}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFilterPanelOpen((prev) => !prev)}
                  className="h-10 rounded-xl border-input bg-white px-3.5 text-xs sm:text-sm font-semibold text-foreground hover:border-[#c8963e] hover:bg-white gap-2"
                >
                  <SlidersHorizontal className="h-4 w-4 text-[#c8963e]" />
                  <span>Search Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#141414] px-1.5 text-[10px] font-bold text-[#f5c542]">
                      {activeFilterCount}
                    </span>
                  )}
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>

                {filterPanelOpen && (
                  <div className="absolute left-0 top-full z-40 mt-2 w-72 sm:w-80 rounded-2xl border border-border bg-white p-3 shadow-2xl space-y-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        value={filterSearch}
                        onChange={(e) => setFilterSearch(e.target.value)}
                        placeholder="Search filter options"
                        className="h-9 pl-8 pr-7 text-xs bg-[#faf8f4]"
                        autoFocus
                      />
                      {filterSearch && (
                        <button
                          type="button"
                          aria-label="Clear filter search"
                          onClick={() => setFilterSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
                      {filteredFilterGroups.categories.length > 0 && (
                        <div className="space-y-1">
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#c8963e]">
                            Category
                          </p>
                          {filteredFilterGroups.categories.map((cat) => {
                            const active = selectedCategory === cat.slug;
                            return (
                              <button
                                key={cat.slug}
                                type="button"
                                onClick={() =>
                                  setSelectedCategory(active ? "all" : cat.slug)
                                }
                                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                                  active
                                    ? "bg-[#141414] text-[#f5c542]"
                                    : "text-foreground hover:bg-[#faf6ee]"
                                }`}
                              >
                                <span>{cat.name}</span>
                                {active && <Check className="h-3.5 w-3.5" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {filteredFilterGroups.tags.length > 0 && (
                        <div className="space-y-1">
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#c8963e]">
                            Tag
                          </p>
                          {filteredFilterGroups.tags.map((t) => {
                            const active = quickTag === t.value;
                            return (
                              <button
                                key={t.value}
                                type="button"
                                onClick={() => setQuickTag(active ? "all" : t.value)}
                                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                                  active
                                    ? "bg-[#141414] text-[#f5c542]"
                                    : "text-foreground hover:bg-[#faf6ee]"
                                }`}
                              >
                                <span>{t.label}</span>
                                {active && <Check className="h-3.5 w-3.5" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {filteredFilterGroups.prices.length > 0 && (
                        <div className="space-y-1">
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#c8963e]">
                            Price
                          </p>
                          {filteredFilterGroups.prices.map((p) => {
                            const active = priceBand === p.value;
                            return (
                              <button
                                key={p.value}
                                type="button"
                                onClick={() => setPriceBand(active ? "all" : p.value)}
                                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                                  active
                                    ? "bg-[#141414] text-[#f5c542]"
                                    : "text-foreground hover:bg-[#faf6ee]"
                                }`}
                              >
                                <span>{p.label}</span>
                                {active && <Check className="h-3.5 w-3.5" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {filteredFilterGroups.sorts.length > 0 && (
                        <div className="space-y-1">
                          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[#c8963e]">
                            Sort Order
                          </p>
                          {filteredFilterGroups.sorts.map((s) => {
                            const active = clientSort === s.value;
                            return (
                              <button
                                key={s.value}
                                type="button"
                                onClick={() => setClientSort(active ? "default" : s.value)}
                                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                                  active
                                    ? "bg-[#141414] text-[#f5c542]"
                                    : "text-foreground hover:bg-[#faf6ee]"
                                }`}
                              >
                                <span>{s.label}</span>
                                {active && <Check className="h-3.5 w-3.5" />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {filteredFilterGroups.categories.length === 0 &&
                        filteredFilterGroups.tags.length === 0 &&
                        filteredFilterGroups.prices.length === 0 &&
                        filteredFilterGroups.sorts.length === 0 && (
                          <p className="py-4 text-center text-xs text-muted-foreground">
                            No matching filters
                          </p>
                        )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Shadcn Select Controls (Tag, Price, Sort) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
              {availableCategories.length > 1 && (
                <div className="col-span-2 sm:w-44">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger aria-label="Filter by category">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Category</SelectLabel>
                        <SelectItem value="all">All Categories</SelectItem>
                        {availableCategories.map((c) => (
                          <SelectItem key={c.slug} value={c.slug}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="sm:w-36">
                <Select value={quickTag} onValueChange={(v) => setQuickTag(v as QuickTag)}>
                  <SelectTrigger aria-label="Filter by tag">
                    <SelectValue placeholder="All Tags" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Tags</SelectLabel>
                      {TAG_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:w-36">
                <Select value={priceBand} onValueChange={(v) => setPriceBand(v as PriceBand)}>
                  <SelectTrigger aria-label="Filter by price">
                    <SelectValue placeholder="All Prices" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Price Range</SelectLabel>
                      {PRICE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="col-span-2 sm:w-44">
                <Select value={clientSort} onValueChange={(v) => setClientSort(v as ClientSort)}>
                  <SelectTrigger aria-label="Sort products">
                    <SelectValue placeholder="Featured" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Sort By</SelectLabel>
                      {SORT_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Count + Active Filter Badges Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-2.5 text-xs">
            <span className="font-medium text-muted-foreground">
              Showing <span className="font-bold text-[#141414]">{visible.length}</span> sweets
            </span>

            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {selectedCategory !== "all" && (
                  <Badge variant="gold" className="gap-1 pr-1.5">
                    {availableCategories.find((c) => c.slug === selectedCategory)?.name}
                    <button
                      type="button"
                      aria-label="Remove category filter"
                      onClick={() => setSelectedCategory("all")}
                      className="cursor-pointer hover:opacity-75"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {quickTag !== "all" && (
                  <Badge variant="gold" className="gap-1 pr-1.5">
                    {TAG_OPTIONS.find((t) => t.value === quickTag)?.label}
                    <button
                      type="button"
                      aria-label="Remove tag filter"
                      onClick={() => setQuickTag("all")}
                      className="cursor-pointer hover:opacity-75"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {priceBand !== "all" && (
                  <Badge variant="gold" className="gap-1 pr-1.5">
                    {PRICE_OPTIONS.find((p) => p.value === priceBand)?.label}
                    <button
                      type="button"
                      aria-label="Remove price filter"
                      onClick={() => setPriceBand("all")}
                      className="cursor-pointer hover:opacity-75"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                {clientSort !== "default" && (
                  <Badge variant="secondary" className="gap-1 pr-1.5">
                    {SORT_OPTIONS.find((s) => s.value === clientSort)?.label}
                    <button
                      type="button"
                      aria-label="Remove sort order"
                      onClick={() => setClientSort("default")}
                      className="cursor-pointer hover:opacity-75"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetFilters}
                  className="h-6 px-2 text-[11px] font-bold text-[#c8963e] hover:text-[#141414]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset All
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-border bg-white p-12 text-center">
          <p className="font-serif text-xl font-bold text-[#141414]">
            {wishlistOnly ? "Your wishlist is empty" : "No matching sweets found"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {wishlistOnly
              ? "Tap the heart icon on any halwa box or Kerala snack to save it here."
              : "Try clearing one of your active filters or search terms."}
          </p>
          {wishlistOnly ? (
            <Button className="mt-4" asChild>
              <Link href="/shop">Browse All Sweets</Link>
            </Button>
          ) : (
            <Button type="button" onClick={resetFilters} className="mt-4">
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
