"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MessageSquareText,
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
    "Namaskaram! Welcome to **Kairali Sweets**. How can I help you today? Ask about Kozhikoden halwa flavours, gift boxes, offers, or your order.",
  suggestions: STARTER_PROMPTS,
};

function renderFormattedReply(text: string) {
  return text.split("\n").map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className={lineIdx > 0 ? "mt-1.5" : undefined}>
        {parts.map((part, partIdx) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={partIdx} className="font-semibold text-[#141414]">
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
  const isProduct = /(halwa|kunafa|omani|box|snack|chip|sweet|under|price|gift)/.test(
    lower
  );

  if (!isProduct) {
    return {
      id: `reply-${Date.now()}`,
      role: "assistant",
      content:
        "We offer free express shipping above ₹799, secure online payment via UPI, Cards & Netbanking (Razorpay), and 100% pure coconut oil Kozhikoden halwas with zero preservatives. Feel free to ask about any specific flavour or gift box!",
    };
  }

  const terms = lower.split(/\s+/).filter((t) => t.length >= 3);
  const matches = FALLBACK_PRODUCTS.filter((p) => {
    const hay = `${p.title} ${p.category_name} ${p.subtitle}`.toLowerCase();
    return terms.some((t) => hay.includes(t));
  }).slice(0, 3);

  const picks =
    matches.length > 0
      ? matches
      : FALLBACK_PRODUCTS.filter((p) => p.is_bestseller).slice(0, 3);

  return {
    id: `reply-${Date.now()}`,
    role: "assistant",
    content: "Here are our matching Kozhikoden halwa & snack picks:",
    products: picks,
    cta: { label: "Browse All Sweets", href: "/shop" },
  };
}

export function AiChatWidget() {
  const { addItem, subtotal, isCartOpen } = useStore();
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

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label="Chat with Kairali Sweets"
          className="flex h-[min(78vh,560px)] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-[#c8963e]/45 bg-white shadow-2xl"
        >
          {/* Obsidian & Gold Header */}
          <div className="flex items-center justify-between border-b border-[#c8963e]/30 bg-[#141414] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white p-1">
                <KsLogo className="h-full w-full" />
              </div>
              <div>
                <h2 className="text-sm font-bold tracking-tight">Kairali Sweets</h2>
                <p className="flex items-center gap-1.5 text-[11px] text-white/75">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Customer Care • Replies instantly
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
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
                        : "rounded-bl-sm border border-neutral-200 bg-white text-neutral-700"
                    }`}
                  >
                    <div>{renderFormattedReply(msg.content)}</div>
                  </div>

                  {/* Product cards shown ONLY when response includes matching products */}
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
                            className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f6f4ef]"
                          >
                            <Image
                              src={prod.image_url}
                              alt={prod.title}
                              fill
                              sizes="56px"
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
                            Cart
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.cta && (
                    <Link
                      href={msg.cta.href}
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#c8963e] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#b58430] transition-colors"
                    >
                      {msg.cta.label}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}

                  {/* Initial starter pills shown ONLY on welcome before any user message */}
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
                            className="rounded-full border border-[#c8963e]/40 bg-white px-2.5 py-1 text-[11px] font-medium text-[#141414] hover:border-[#c8963e] hover:bg-[#c8963e]/10 transition-colors cursor-pointer"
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
            className="flex items-center gap-2 border-t border-neutral-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write your message..."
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

      {/* Floating Launcher Pill */}
      <button
        type="button"
        aria-label={isOpen ? "Close chat with Kairali" : "Chat with Kairali"}
        onClick={() => setIsOpen((prev) => !prev)}
        className="group flex items-center gap-2.5 rounded-full border border-[#c8963e]/60 bg-[#141414] px-4 py-3 text-white shadow-xl shadow-black/25 hover:bg-[#c8963e] transition-all duration-200 cursor-pointer"
      >
        <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#c8963e] text-white group-hover:bg-[#141414] transition-colors">
          {isOpen ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <MessageSquareText className="h-3.5 w-3.5" />
          )}
        </span>
        <span className="text-xs font-bold tracking-wide">
          {isOpen ? "Close Chat" : "Chat with Kairali"}
        </span>
      </button>
    </div>
  );
}
