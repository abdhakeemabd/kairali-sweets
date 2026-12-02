import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Express Checkout",
  description:
    "Complete your Kairali Sweets order with UPI, Cards, Netbanking, or Cash on Delivery across India.",
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
