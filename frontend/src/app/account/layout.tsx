import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Account — Sign In & Email Verification",
  description:
    "Sign in or create your Kairali Sweets customer account with email OTP verification to view orders and track deliveries.",
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
