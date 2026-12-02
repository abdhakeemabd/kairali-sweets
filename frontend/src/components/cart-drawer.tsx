"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";

import { useStore } from "@/context/store-context";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQty,
    removeItem,
    subtotal,
    freeShippingThreshold,
  } = useStore();

  if (!isCartOpen) return null;

  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl border-l border-border">
        <div className="flex items-center justify-between border-b border-border bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-lg font-bold text-jaggery">Your Mithai Box</h2>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={() => setIsCartOpen(false)}
            className="rounded-full p-1.5 hover:bg-secondary cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-border bg-secondary/70 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-jaggery mb-1.5">
            <Truck className="h-4 w-4 text-primary" />
            {remaining === 0 ? (
              <span>Unlocked FREE Express Pan-India Delivery!</span>
            ) : (
              <span>Add {formatINR(remaining)} more for FREE Express Shipping</span>
            )}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mb-4">
                <ShoppingBag className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="font-serif text-lg font-semibold text-jaggery">
                Your sweet box is empty
              </p>
              <p className="mt-1 text-sm text-muted-foreground max-w-xs">
                Explore our signature 24-variety Kozhikoden halwa box or tender coconut specials.
              </p>
              <Button
                className="mt-5"
                onClick={() => setIsCartOpen(false)}
                asChild
              >
                <Link href="/shop">Browse Sweets</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.variantLabel}`}
                className="flex gap-3.5 rounded-2xl border border-border bg-white p-3"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-secondary">
                  <Image
                    src={item.image_url}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="text-sm font-semibold text-jaggery hover:text-primary line-clamp-1"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                    </div>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => removeItem(item.productId, item.variantLabel)}
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-border bg-ivory">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() =>
                          updateQty(item.productId, item.variantLabel, item.quantity - 1)
                        }
                        className="px-2.5 py-1 hover:text-primary cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2 text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() =>
                          updateQty(item.productId, item.variantLabel, item.quantity + 1)
                        }
                        className="px-2.5 py-1 hover:text-primary cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-jaggery">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-white p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-lg font-bold text-jaggery">{formatINR(subtotal)}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Taxes included. Apply coupons like <span className="font-semibold text-primary">KAIRALI10</span> at checkout.
            </p>
            <Button
              size="lg"
              className="w-full"
              onClick={() => setIsCartOpen(false)}
              asChild
            >
              <Link href="/checkout">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
