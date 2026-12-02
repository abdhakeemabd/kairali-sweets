import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Sign in to your Kairali Sweets account to track live order preparation, dispatch, and pan-India delivery status.",
};

export default function TrackOrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
