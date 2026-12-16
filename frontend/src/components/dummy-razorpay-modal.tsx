"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, CreditCard, Lock, Smartphone, XCircle } from "lucide-react";

import { verifyDummyPayment } from "@/lib/api";
import type { Order } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface DummyRazorpayModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderNumber: string;
  razorpayOrderId: string;
  amountINR: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: (order: Order) => void;
}

export function DummyRazorpayModal({
  open,
  onOpenChange,
  orderNumber,
  razorpayOrderId,
  amountINR,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
}: DummyRazorpayModalProps) {
  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const simulatePayment = async (outcome: "success" | "failed") => {
    setProcessing(true);
    setErrorMsg(null);
    try {
      const res = await verifyDummyPayment(orderNumber, outcome, method);
      if (res.verified) {
        onSuccess(res.order);
      }
    } catch {
      setErrorMsg(
        outcome === "failed"
          ? "Simulated payment failure recorded. Try 'Simulate Success' to complete order."
          : "Payment verification failed. Check backend server."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden p-0 border-0 shadow-2xl">
        {/* Razorpay-inspired Header */}
        <div className="bg-[#0b2347] p-5 text-white">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gold font-serif text-lg font-bold text-white">
                  K
                </div>
                <div>
                  <DialogTitle className="text-white text-base font-sans">
                    Kairali Sweets
                  </DialogTitle>
                  <p className="text-xs text-blue-200">
                    Order {orderNumber} • {razorpayOrderId}
                  </p>
                </div>
              </div>
              <Badge className="bg-amber-400 text-slate-950 font-bold text-[10px]">
                DUMMY TEST MODE
              </Badge>
            </div>
          </DialogHeader>
          <div className="mt-4 flex items-baseline justify-between border-t border-white/15 pt-3">
            <span className="text-xs text-blue-200">Payable Amount</span>
            <span className="text-2xl font-bold">{formatINR(amountINR)}</span>
          </div>
        </div>

        <div className="p-5 space-y-4 bg-white">
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2 text-xs text-slate-600 flex items-center justify-between">
            <span>{customerName}</span>
            <span>{customerPhone || customerEmail}</span>
          </div>

          <Tabs value={method} onValueChange={setMethod}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upi" className="text-xs gap-1">
                <Smartphone className="h-3.5 w-3.5" /> UPI
              </TabsTrigger>
              <TabsTrigger value="card" className="text-xs gap-1">
                <CreditCard className="h-3.5 w-3.5" /> Card
              </TabsTrigger>
              <TabsTrigger value="netbanking" className="text-xs gap-1">
                <Building2 className="h-3.5 w-3.5" /> Bank
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upi" className="space-y-3 pt-2">
              <p className="text-xs text-muted-foreground">
                Demo UPI ID (no real money is charged):
              </p>
              <Input
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="Enter UPI ID"
                aria-label="UPI ID"
              />
            </TabsContent>

            <TabsContent value="card" className="space-y-2.5 pt-2">
              <Input placeholder="Enter card number" aria-label="Card number" />
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Expiry (MM/YY)" aria-label="Card expiry" />
                <Input placeholder="CVV" aria-label="Card CVV" />
              </div>
            </TabsContent>

            <TabsContent value="netbanking" className="space-y-2 pt-2">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {["SBI Demo", "HDFC Demo", "ICICI Demo", "Federal Bank"].map((bank) => (
                  <div
                    key={bank}
                    className="rounded-xl border border-border bg-ivory px-3 py-2 font-medium text-center"
                  >
                    {bank}
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-2 pt-1">
            <Button
              type="button"
              size="lg"
              className="w-full bg-[#1b64f2] hover:bg-[#1552cc] text-white"
              disabled={processing}
              onClick={() => simulatePayment("success")}
            >
              <CheckCircle2 className="h-4 w-4" />
              {processing ? "Verifying..." : `Pay ${formatINR(amountINR)} (Simulate Success)`}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full text-xs text-destructive border-destructive/30 hover:bg-red-50"
              disabled={processing}
              onClick={() => simulatePayment("failed")}
            >
              Simulate Payment Failure
            </Button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3" />
            Secured by Razorpay Sandbox Simulator (Replace keys in .env for live payments)
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
