"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

import { getCurrentUser } from "@/lib/api";
import type { CartItem, UserProfile } from "@/lib/types";

interface StoreContextValue {
  items: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addItem: (item: CartItem) => void;
  updateQty: (productId: number, variantLabel: string, qty: number) => void;
  removeItem: (productId: number, variantLabel: string) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
  freeShippingThreshold: number;
  wishlist: number[];
  toggleWishlist: (productId: number, title?: string) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  token: string | null;
  user: UserProfile | null;
  setAuthSession: (token: string, user: UserProfile) => void;
  logout: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "kairali_cart_v1";
const WISHLIST_STORAGE_KEY = "kairali_wishlist_v1";
const AUTH_TOKEN_KEY = "kairali_token_v1";
const AUTH_USER_KEY = "kairali_user_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) setItems(JSON.parse(savedCart));

      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

      const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
      const savedUser = localStorage.getItem(AUTH_USER_KEY);
      if (savedToken) {
        setToken(savedToken);
        if (savedUser) setUser(JSON.parse(savedUser));
        getCurrentUser(savedToken)
          .then((profile) => {
            setUser(profile);
            localStorage.setItem(AUTH_USER_KEY, JSON.stringify(profile));
          })
          .catch(() => {
            localStorage.removeItem(AUTH_TOKEN_KEY);
            localStorage.removeItem(AUTH_USER_KEY);
            setToken(null);
            setUser(null);
          });
      }
    } catch {
      // Ignore storage read errors in restricted environments
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, wishlist, hydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const toggleWishlist = (productId: number, title?: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(
        exists
          ? `Removed ${title || "item"} from wishlist`
          : `Saved ${title || "item"} to wishlist`
      );
      return next;
    });
  };

  const addItem = (incoming: CartItem) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === incoming.productId && i.variantLabel === incoming.variantLabel
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + incoming.quantity };
        return next;
      }
      return [...prev, incoming];
    });
    showToast(`Added ${incoming.title} (${incoming.variantLabel}) to cart`);
    setIsCartOpen(true);
  };

  const updateQty = (productId: number, variantLabel: string, qty: number) => {
    if (qty <= 0) {
      removeItem(productId, variantLabel);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.variantLabel === variantLabel
          ? { ...i, quantity: qty }
          : i
      )
    );
  };

  const removeItem = (productId: number, variantLabel: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.variantLabel === variantLabel))
    );
  };

  const clearCart = () => setItems([]);

  const setAuthSession = (nextToken: string, nextUser: UserProfile) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser));
    } catch {
      // Ignore storage errors
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    } catch {
      // Ignore
    }
  };

  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotal = items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        items,
        isCartOpen,
        setIsCartOpen,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        totalCount,
        subtotal,
        freeShippingThreshold: 799,
        wishlist,
        toggleWishlist,
        toastMessage,
        showToast,
        token,
        user,
        setAuthSession,
        logout,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full bg-jaggery px-5 py-3 text-sm font-medium text-ivory shadow-xl border border-gold/40">
          {toastMessage}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
