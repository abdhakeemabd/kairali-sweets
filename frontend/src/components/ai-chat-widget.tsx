"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  MessageCircle,
  Plus,
  RotateCcw,
  Send,
  X,
} from "lucide-react";

import { KsLogo } from "@/components/ks-logo";
import { useStore } from "@/context/store-context";
import { sendAiChatMessage } from "@/lib/api";
import { FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import type { AiChatCta, AiChatHistoryItem, Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: Product[];
  suggestions?: string[];
  cta?: AiChatCta | null;
}

const STARTER_PROMPTS = [
  "Best gift boxes",
  "Halwas under ₹300",
  "Active coupon codes",
  "Delivery & ingredients",
];

const INITIAL_MESSAGE: UiMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Namaskaram! Welcome to **Kairali Sweets**. How can I help you today? Ask about Kozhikoden halwa flavours, gift boxes, offers, or delivery.",
  suggestions: STARTER_PROMPTS,
};

function renderFormattedReply(text: string) {
  return text.split("\n").map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : undefined}>
        {parts.map((part, partIdx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={partIdx} className="font-semibold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={partIdx}>{part}</React.Fragment>
          )
        )}
      </p>
    );
  });
}

function buildOfflineReply(message: string): UiMessage {
  const lower = message.toLowerCase();

  if (/(coupon|promo|code|discount|offer)/.test(lower)) {
    return {
      id: `reply-${Date.now()}`,
      role: "assistant",
      content:
        "Active coupon codes:\n• **KAIRALI10** — 10% OFF above ₹499\n• **FESTIVE150** — Flat ₹150 OFF above ₹999\n• **FESTIVE15** — 15% OFF above ₹1,499\n• **AGAIN20** — 20% OFF repeat orders above ₹799",
    };
  }

  if (/(deliver|shipping|pincode|india|kerala|time|days|shelf|ingredient|maida|oil)/.test(lower)) {
    return {
      id: `reply-${Date.now()}`,
      role: "assistant",
      content:
        "We offer **same/next-day delivery in Kerala** and **2–5 business days across India** (free shipping ₹799+). All halwas are made with pure cold-pressed coconut oil & palm jaggery with **zero maida or preservatives**, lasting **30–45 days vacuum-sealed**.",
    };
  }

  const budgetMatch = lower.match(/(?:under|below|within)\s*(?:rs\.?|inr|₹)?\s*(\d{2,5})/);
  const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;

  const isProduct =
    maxBudget !== null ||
    /(halwa|kunafa|omani|box|snack|chip|sweet|gift|dry fruit|assorted)/.test(lower);

  if (!isProduct) {
    return {
      id: `reply-${Date.now()}`,
      role: "assistant",
      content:
        "I can help you explore Kozhikoden halwas, assorted gift boxes, active coupon codes, or pan-India shipping details. What would you like to know?",
    };
  }

  let pool = FALLBACK_PRODUCTS;
  if (maxBudget !== null) {
    pool = pool.filter((p) => Number(p.price) <= maxBudget);
  }

  if (/(gift|box|assorted)/.test(lower)) {
    pool = pool.filter((p) => p.category_slug === "assorted-boxes" || p.is_festive);
  } else if (/(snack|chip|murukku|mixture)/.test(lower)) {
    pool = pool.filter((p) => p.category_slug === "snacks-items");
  } else {
    const terms = lower.split(/\s+/).filter((t) => t.length >= 3 && !/^\d+$/.test(t));
    const filtered = pool.filter((p) => {
      const hay = `${p.title} ${p.category_name} ${p.subtitle}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });
    if (filtered.length > 0) pool = filtered;
  }

  const picks = pool.slice(0, 3);
  return {
    id: `reply-${Date.now()}`,
    role: "assistant",
    content:
      maxBudget !== null
        ? `Here are our handcrafted picks under ₹${maxBudget}:`
        : "Here are our matching Kozhikoden halwa & snack picks:",
    products: picks.length > 0 ? picks : FALLBACK_PRODUCTS.slice(0, 3),
    cta: { label: "Browse All Sweets", href: "/shop" },
  };
}

export function AiChatWidget() {
  const { addItem, subtotal, isCartOpen } = useStore();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([INITIAL_MESSAGE]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: UiMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const historyPayload: AiChatHistoryItem[] = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await sendAiChatMessage(trimmed, historyPayload, subtotal);
      setMessages((prev) => [
        ...prev,
        {
          id: `reply-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          products: res.products && res.products.length > 0 ? res.products : undefined,
          cta: res.cta,
        },
      ]);
    } catch {
      setMessages((prev) => [...prev, buildOfflineReply(trimmed)]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  if (isCartOpen) return null;

  const isProductPage = pathname?.startsWith("/products/");

  return (
    <div
      className={`fixed right-4 sm:right-5 z-40 flex flex-col items-end gap-3 ${
        isProductPage ? "bottom-20 sm:bottom-20" : "bottom-5"
      }`}
    >
      {isOpen && (
        <section
          aria-label="Chat with Kairali Sweets"
          className="flex h-[min(74vh,520px)] w-[min(92vw,375px)] flex-col overflow-hidden rounded-2xl border border-[#c8963e]/45 bg-white shadow-2xl"
        >
          {/* Obsidian & Gold Header */}
          <div className="flex items-center justify-between border-b border-[#c8963e]/35 bg-[#141414] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white p-1">
                <KsLogo className="h-full w-full" />
              </div>
              <div>
                <h2 className="text-sm font-bold tracking-tight">Kairali Sweets</h2>
                <p className="flex items-center gap-1.5 text-[11px] text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Customer Care • Online
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <a
                href="https://wa.me/919847024800"
                target="_blank"
                rel="noopener noreferrer"
                title="Message on WhatsApp"
                aria-label="Open WhatsApp support"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-[#f5c542] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <button
                type="button"
                aria-label="Reset conversation"
                title="New chat"
                onClick={handleReset}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Close chat"
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3.5 overflow-y-auto bg-[#faf8f4] p-4 text-xs sm:text-[13px]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"} gap-2`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 leading-relaxed shadow-xs ${
                      isUser
                        ? "rounded-br-sm bg-[#141414] text-white"
                        : "rounded-bl-sm border border-neutral-200 bg-white text-neutral-800"
                    }`}
                  >
                    <div>{renderFormattedReply(msg.content)}</div>
                  </div>

                  {msg.products && msg.products.length > 0 && (
                    <div className="w-full space-y-2">
                      {msg.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white p-2 shadow-xs hover:border-[#c8963e]/70 transition-colors"
                        >
                          <Link
                            href={`/products/${prod.slug}`}
                            onClick={() => setIsOpen(false)}
                            className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#f6f4ef]"
                          >
                            <Image
                              src={prod.image_url}
                              alt={prod.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/products/${prod.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="block truncate text-xs font-semibold text-[#141414] hover:text-[#c8963e]"
                            >
                              {prod.title}
                            </Link>
                            <p className="text-[11px] text-neutral-500">
                              {prod.weight_label} •{" "}
                              <span className="font-bold text-[#141414]">
                                {formatINR(Number(prod.price))}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addItem({
                                productId: prod.id,
                                slug: prod.slug,
                                title: prod.title,
                                image_url: prod.image_url,
                                variantLabel: prod.weight_label,
                                unitPrice: Number(prod.price),
                                compareAtPrice: prod.compare_at_price
                                  ? Number(prod.compare_at_price)
                                  : undefined,
                                quantity: 1,
                              })
                            }
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#141414] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#c8963e] transition-colors cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            Add
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.cta && (
                    <Link
                      href={msg.cta.href}
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8963e] px-3 py-1.5 text-[11px] font-bold text-[#141414] hover:bg-[#f5c542] transition-colors"
                    >
                      {msg.cta.label}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}

                  {msg.id === "welcome" &&
                    messages.length === 1 &&
                    msg.suggestions &&
                    msg.suggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {msg.suggestions.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => void sendMessage(chip)}
                            className="rounded-full border border-[#c8963e]/40 bg-white px-2.5 py-1 text-[11px] font-medium text-[#141414] hover:border-[#c8963e] hover:bg-[#faf6ee] transition-colors cursor-pointer"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-3.5 py-2.5 text-neutral-500 shadow-xs">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#c8963e] [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#c8963e] [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#c8963e]" />
                </div>
              </div>
            )}
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3"
          >
            <input
              type="text"
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter your message"
              aria-label="Message Kairali Sweets"
              className="flex-1 rounded-xl border border-neutral-200 bg-[#faf8f4] px-3.5 py-2 text-xs sm:text-sm text-[#141414] placeholder:text-neutral-400 focus:border-[#c8963e] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#141414] text-white hover:bg-[#c8963e] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}

      {/* Clean White & Gold Branded Launcher Pill */}
      <button
        type="button"
        aria-label={isOpen ? "Close chat with Kairali" : "Chat with Kairali"}
        onClick={() => setIsOpen((prev) => !prev)}
        className="group flex items-center gap-2.5 rounded-full border border-[#c8963e]/70 bg-white px-3.5 py-2.5 text-[#141414] shadow-[0_12px_32px_-8px_rgba(20,20,20,0.28)] hover:border-[#c8963e] hover:bg-[#faf6ee] active:scale-[0.98] transition-all duration-200 cursor-pointer"
      >
        <span className="relative flex h-7 w-7 items-center justify-center rounded-full border border-[#c8963e]/40 bg-white p-1">
          {isOpen ? (
            <X className="h-4 w-4 text-[#141414]" />
          ) : (
            <>
              <KsLogo className="h-full w-full" />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            </>
          )}
        </span>
        <span className="pr-1 text-xs font-bold tracking-wide text-[#141414]">
          {isOpen ? "Close Chat" : "Chat with Kairali"}
        </span>
      </button>
    </div>
  );
}
