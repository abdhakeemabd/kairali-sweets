import Link from "next/link";
import { CheckCircle2, PackageCheck, ShoppingBag } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RepeatCouponCard } from "@/components/repeat-coupon-card";
import { trackOrder } from "@/lib/api";
import { formatINR } from "@/lib/utils";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  let order = null;
  try {
    order = await trackOrder(orderNumber);
  } catch {
    order = null;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-border bg-white p-8 sm:p-10 text-center space-y-6 shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <div className="space-y-2">
          <Badge variant="gold">Order Confirmed</Badge>
          <h1 className="font-serif text-3xl font-bold text-jaggery sm:text-4xl">
            Nanni! Your Sweet Box is Being Prepared
          </h1>
          <p className="text-sm text-muted-foreground">
            Order Number: <span className="font-mono font-bold text-jaggery">{orderNumber}</span>
          </p>
        </div>

        {order && (
          <div className="rounded-2xl border border-border bg-ivory p-5 text-left space-y-3">
            <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span>Payment Method: {order.payment_method}</span>
              <span>Payment Status: {order.payment_status}</span>
            </div>
            {order.razorpay_payment_id && (
              <p className="text-xs text-muted-foreground">
                Dummy Razorpay Payment ID:{" "}
                <span className="font-mono text-jaggery">{order.razorpay_payment_id}</span>
              </p>
            )}
            <div className="border-t border-border pt-3 space-y-1.5 text-sm">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    {item.product_title} ({item.variant_label}) × {item.quantity}
                  </span>
                  <span className="font-semibold">{formatINR(item.line_total)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-border pt-2 font-bold text-jaggery">
                <span>Total Amount</span>
                <span>{formatINR(order.total_amount)}</span>
              </div>
            </div>
          </div>
        )}

        <RepeatCouponCard />

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild>
            <Link href="/track-order">
              <PackageCheck className="h-4 w-4" />
              Track Order
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/shop">
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
