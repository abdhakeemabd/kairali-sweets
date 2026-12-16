"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, ShieldCheck, Tag } from "lucide-react";

import { DummyRazorpayModal } from "@/components/dummy-razorpay-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/context/store-context";
import {
  createOrder,
  getIndiaDistricts,
  getIndiaStates,
  type IndiaDistrictOption,
  type IndiaStateOption,
  validateCoupon,
} from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const FALLBACK_STATES: IndiaStateOption[] = [
  { name: "Kerala", iso_code: "KL" },
  { name: "Karnataka", iso_code: "KA" },
  { name: "Tamil Nadu", iso_code: "TN" },
  { name: "Maharashtra", iso_code: "MH" },
  { name: "Delhi", iso_code: "DL" },
];

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    freeShippingThreshold,
    clearCart,
    token,
    user,
    showToast,
    appliedCouponCode,
    cartGiftNote,
    recordPurchasedOrder,
  } = useStore();
  const router = useRouter();

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    shipping_address: "",
    city: "",
    state: "",
    pincode: "",
    gift_note: "",
    payment_method: "RAZORPAY_DUMMY" as const,
  });

  const [states, setStates] = useState<IndiaStateOption[]>(FALLBACK_STATES);
  const [districts, setDistricts] = useState<IndiaDistrictOption[]>([]);
  const [loadingDistricts, setLoadingDistricts] = useState(false);

  useEffect(() => {
    let active = true;
    getIndiaStates()
      .then((list) => {
        if (active && list.length > 0) setStates(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!form.state) {
      setDistricts([]);
      return;
    }
    let active = true;
    setLoadingDistricts(true);
    getIndiaDistricts(form.state)
      .then((list) => {
        if (!active) return;
        setDistricts(list);
        if (form.city && !list.some((d) => d.name === form.city)) {
          setForm((prev) => ({ ...prev, city: "" }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingDistricts(false);
      });
    return () => {
      active = false;
    };
  }, [form.state, form.city]);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
    description: string;
  } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  useEffect(() => {
    if (!appliedCouponCode || subtotal <= 0) return;
    let active = true;
    validateCoupon(appliedCouponCode, subtotal)
      .then((res) => {
        if (!active) return;
        setAppliedCoupon({
          code: res.code,
          discount: Number(res.discount_amount),
          description: res.description,
        });
        setCouponError(null);
      })
      .catch(() => {
        // Ignore if subtotal no longer satisfies threshold
      });
    return () => {
      active = false;
    };
  }, [appliedCouponCode, subtotal]);

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [razorpaySession, setRazorpaySession] = useState<{
    orderNumber: string;
    razorpayOrderId: string;
    amountINR: number;
  } | null>(null);

  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 69;
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const grandTotal = Math.max(0, subtotal - discount + shippingFee);

  const handleApplyCoupon = async () => {
    setCouponError(null);
    if (!couponInput.trim()) return;
    try {
      const res = await validateCoupon(couponInput.trim(), subtotal);
      setAppliedCoupon({
        code: res.code,
        discount: Number(res.discount_amount),
        description: res.description,
      });
      showToast(`Applied ${res.code}!`);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err instanceof Error ? err.message : "Invalid coupon.");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    setCheckoutError(null);

    try {
      const res = await createOrder(
        {
          ...form,
          coupon_code: appliedCoupon?.code || "",
          items: items.map((i) => ({
            product_id: i.productId,
            variant_label: i.variantLabel,
            quantity: i.quantity,
          })),
        },
        token || undefined
      );

      setRazorpaySession({
        orderNumber: res.order.order_number,
        razorpayOrderId: res.razorpay.order_id,
        amountINR: Number(res.order.total_amount),
      });
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : "Could not create order. Make sure the Django API is running."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRazorpaySuccess = (paidOrder: Order) => {
    setRazorpaySession(null);
    recordPurchasedOrder(paidOrder);
    clearCart();
    router.push(`/order-success/${paidOrder.order_number}`);
  };

  if (items.length === 0 && !razorpaySession) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-jaggery">Your Mithai Box is Empty</h1>
        <p className="text-sm text-muted-foreground">
          Add our 24-variety Kozhikoden Halwa box or festive hampers to proceed to checkout.
        </p>
        <Button asChild size="lg">
          <Link href="/shop">Explore Sweets</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Express Checkout
        </p>
        <h1 className="font-serif text-3xl font-bold text-jaggery sm:text-4xl">
          Complete Your Order
        </h1>
      </div>

      <form onSubmit={handlePlaceOrder} autoComplete="off" className="grid gap-10 lg:grid-cols-12 items-start">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl font-bold text-jaggery">1. Delivery Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="chk-name">Full Name *</Label>
                <Input
                  id="chk-name"
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  placeholder="Enter full name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chk-phone">Phone / WhatsApp *</Label>
                <Input
                  id="chk-phone"
                  required
                  value={form.customer_phone}
                  onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  placeholder="Enter 10-digit phone number"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="chk-email">Email for Order Receipt *</Label>
              <Input
                id="chk-email"
                type="email"
                required
                value={form.customer_email}
                onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                placeholder="Enter email address"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="chk-addr">Full Street Address *</Label>
              <Textarea
                id="chk-addr"
                required
                value={form.shipping_address}
                onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
                placeholder="Enter full street address, building & landmark"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="chk-state">State (India) *</Label>
                <select
                  id="chk-state"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value, city: "" })}
                  className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="" disabled>
                    Select State
                  </option>
                  {states.map((st) => (
                    <option key={st.iso_code} value={st.name}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chk-city">District / City *</Label>
                <select
                  id="chk-city"
                  required
                  disabled={!form.state || loadingDistricts}
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
                >
                  <option value="" disabled>
                    {loadingDistricts ? "Loading districts..." : "Select District / City"}
                  </option>
                  {districts.map((dist) => (
                    <option key={dist.name} value={dist.name}>
                      {dist.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="chk-pin">Pincode *</Label>
                <Input
                  id="chk-pin"
                  required
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })
                  }
                  placeholder="Enter 6-digit pincode"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="chk-gift">Complimentary Gift Card Message (Optional)</Label>
              <Input
                id="chk-gift"
                value={form.gift_note}
                onChange={(e) => setForm({ ...form, gift_note: e.target.value })}
                placeholder="Enter gift message (optional)"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-xl font-bold text-jaggery">2. Payment Method</h2>
            <div className="rounded-2xl border border-primary bg-primary/5 ring-2 ring-primary/20 p-4 text-left">
              <div className="flex items-center justify-between">
                <CreditCard className="h-5 w-5 text-primary" />
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  DEMO MODE
                </span>
              </div>
              <p className="mt-2 font-semibold text-sm text-jaggery">
                Razorpay (UPI / Cards / Netbanking)
              </p>
              <p className="text-xs text-muted-foreground">
                Opens interactive dummy Razorpay online checkout
              </p>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 rounded-3xl border border-border bg-white p-6 sm:p-8 space-y-5 sticky top-24">
          <h2 className="font-serif text-xl font-bold text-jaggery">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantLabel}`}
                className="flex items-center gap-3 text-sm"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                  <Image
                    src={item.image_url}
                    alt={item.title}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-jaggery truncate">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.variantLabel} × {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-jaggery">
                  {formatINR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon Input */}
          <div className="border-t border-border pt-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 flex-wrap">
              <Tag className="h-3.5 w-3.5 text-gold" />
              Active codes: <span className="font-bold text-primary">KAIRALI10</span> •{" "}
              <span className="font-bold text-primary">FESTIVE150</span> •{" "}
              <span className="font-bold text-primary">FESTIVE15</span> •{" "}
              <span className="font-bold text-primary">AGAIN20</span>
            </p>
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter coupon code"
              />
              <Button type="button" variant="outline" onClick={handleApplyCoupon}>
                Apply
              </Button>
            </div>
            {appliedCoupon && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {appliedCoupon.code} applied (-{formatINR(appliedCoupon.discount)})
              </p>
            )}
            {couponError && <p className="text-xs text-destructive">{couponError}</p>}
          </div>

          <div className="border-t border-border pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon Discount</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted-foreground">
              <span>Express Shipping</span>
              <span>{shippingFee === 0 ? "FREE" : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-jaggery">
              <span>Total Payable</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>

          {checkoutError && (
            <div className="rounded-xl border border-destructive/30 bg-red-50 p-3 text-xs text-destructive">
              {checkoutError}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting
              ? "Creating Order..."
              : `Pay ${formatINR(grandTotal)} with Razorpay (Demo)`}
          </Button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Freshly packed in tamper-proof Kozhikode boxes
          </p>
        </div>
      </form>

      {razorpaySession && (
        <DummyRazorpayModal
          open={true}
          onOpenChange={(open) => {
            if (!open) setRazorpaySession(null);
          }}
          orderNumber={razorpaySession.orderNumber}
          razorpayOrderId={razorpaySession.razorpayOrderId}
          amountINR={razorpaySession.amountINR}
          customerName={form.customer_name}
          customerEmail={form.customer_email}
          customerPhone={form.customer_phone}
          onSuccess={handleRazorpaySuccess}
        />
      )}
    </div>
  );
}
