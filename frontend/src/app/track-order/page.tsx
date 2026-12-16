"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, PackageSearch, Truck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/context/store-context";
import { trackOrder } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const STEPS = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];

export default function TrackOrderPage() {
  const { user, token } = useStore();
  const [orderNumber, setOrderNumber] = useState("KS-2026-DEMO01");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || !token) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-[#c8963e]">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-neutral-900">
          Sign In to Track Your Order
        </h1>
        <p className="text-sm text-neutral-600">
          Please sign in to your Kairali Sweets account to view live order tracking and
          delivery status.
        </p>
        <Button asChild>
          <Link href="/account">Sign In / My Account</Link>
        </Button>
      </div>
    );
  }

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await trackOrder(orderNumber.trim(), phone.trim() || undefined);
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : "Order not found.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
          <PackageSearch className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-jaggery sm:text-4xl">
          Track Your Sweet Box
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your order number (try seeded sample{" "}
          <code className="font-mono font-bold text-primary">KS-2026-DEMO01</code>).
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        autoComplete="off"
        className="rounded-2xl border border-border bg-white p-6 shadow-xs grid gap-4 sm:grid-cols-12 items-end"
      >
        <div className="sm:col-span-5 space-y-1.5">
          <Label htmlFor="order-num">Order Number *</Label>
          <Input
            id="order-num"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Enter order number"
          />
        </div>
        <div className="sm:col-span-4 space-y-1.5">
          <Label htmlFor="order-phone">Phone (Optional)</Label>
          <Input
            id="order-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
          />
        </div>
        <div className="sm:col-span-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Checking..." : "Track Order"}
          </Button>
        </div>
      </form>

      {error && (
        <div className="rounded-2xl border border-destructive/30 bg-red-50 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {order && (
        <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-xs text-muted-foreground">Order Number</p>
              <h2 className="font-serif text-2xl font-bold text-jaggery">
                {order.order_number}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={order.payment_status === "PAID" ? "default" : "gold"}>
                Payment: {order.payment_status}
              </Badge>
              <Badge variant="secondary">Status: {order.status}</Badge>
            </div>
          </div>

          {order.status !== "CANCELLED" && (
            <div className="grid grid-cols-5 gap-2 pt-2">
              {STEPS.map((st, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={st} className="text-center space-y-2">
                    <div
                      className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                        done
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-ivory text-muted-foreground"
                      }`}
                    >
                      {st === "SHIPPED" ? (
                        <Truck className="h-4 w-4" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                    </div>
                    <p
                      className={`text-[11px] font-semibold ${
                        done ? "text-jaggery" : "text-muted-foreground"
                      }`}
                    >
                      {st}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2 border-t border-border pt-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Shipping To
              </h3>
              <p className="text-sm font-bold text-jaggery">{order.customer_name}</p>
              <p className="text-sm text-muted-foreground">
                {order.shipping_address}, {order.city}, {order.state} - {order.pincode}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Phone: {order.customer_phone}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Items Ordered
              </h3>
              <ul className="space-y-1.5 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.product_title} ({item.variant_label}) × {item.quantity}
                    </span>
                    <span className="font-semibold">{formatINR(item.line_total)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-border pt-2 text-base font-bold text-jaggery">
                <span>Total Paid</span>
                <span>{formatINR(order.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
