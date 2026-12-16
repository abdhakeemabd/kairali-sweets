import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Express Checkout",
  description:
    "Complete your Kairali Sweets order securely online with UPI, Cards, or Netbanking across India.",
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
