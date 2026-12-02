"use client";

import Link from "next/link";

import { useStore } from "@/context/store-context";

export function TrackOrderCta() {
  const { user } = useStore();

  if (user) {
    return (
      <Link
        href="/track-order"
        className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-xs font-bold text-neutral-950 hover:bg-neutral-100 transition-colors"
      >
        Track Order
      </Link>
    );
  }

  return (
    <Link
      href="/shop"
      className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-xs font-bold text-neutral-950 hover:bg-neutral-100 transition-colors"
    >
      Shop All Sweets
    </Link>
  );
}
