import {
  FALLBACK_CATEGORIES,
  FALLBACK_HOME,
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
} from "./fallback-data";
import type {
  AdminStats,
  AiChatHistoryItem,
  AiChatResponse,
  Category,
  CorporateInquiry,
  Coupon,
  CustomerVideoReview,
  HomePayload,
  Order,
  Product,
  Review,
  UserProfile,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001/api";

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    ...(options.next ? {} : { cache: options.cache ?? "no-store" }),
    signal:
      options.signal ??
      (typeof window === "undefined" ? AbortSignal.timeout(2500) : undefined),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message =
      body.detail ||
      body.message ||
      (typeof body === "object" ? JSON.stringify(body) : res.statusText);
    throw new Error(message || `Request failed (${res.status})`);
  }
  if (res.status === 204) {
    return {} as T;
  }
  return res.json();
}

export async function getStorefrontHome(): Promise<HomePayload> {
  try {
    return await apiFetch<HomePayload>("/storefront/home/", {
      cache: "no-store",
    });
  } catch {
    return FALLBACK_HOME;
  }
}

export async function getCategories(): Promise<Category[]> {
  try {
    return await apiFetch<Category[]>("/categories/", {
      next: { revalidate: 60 },
    });
  } catch {
    return FALLBACK_CATEGORIES;
  }
}

export async function getProducts(params?: {
  category?: string;
  tag?: string;
  search?: string;
  sort?: string;
}): Promise<Product[]> {
  const qs = new URLSearchParams();
  if (params?.category) qs.set("category", params.category);
  if (params?.tag) qs.set("tag", params.tag);
  if (params?.search) qs.set("search", params.search);
  if (params?.sort) qs.set("sort", params.sort);
  const query = qs.toString() ? `?${qs.toString()}` : "";

  try {
    return await apiFetch<Product[]>(`/products/${query}`);
  } catch {
    let list = [...FALLBACK_PRODUCTS];
    if (params?.category) {
      list = list.filter((p) => p.category_slug === params.category);
    }
    if (params?.tag === "bestseller") list = list.filter((p) => p.is_bestseller);
    if (params?.tag === "trending") list = list.filter((p) => p.is_trending);
    if (params?.tag === "festive") list = list.filter((p) => p.is_festive);
    if (params?.tag === "deal") list = list.filter((p) => p.is_deal);
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category_name.toLowerCase().includes(q)
      );
    }
    if (params?.sort === "price_asc") {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (params?.sort === "price_desc") {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    return await apiFetch<Product>(`/products/${slug}/`, {
      next: { revalidate: 30 },
    });
  } catch {
    const found = FALLBACK_PRODUCTS.find((p) => p.slug === slug);
    if (!found) return null;
    return {
      ...found,
      reviews: FALLBACK_REVIEWS.filter((r) => r.product === found.id),
      related_products: FALLBACK_PRODUCTS.filter(
        (p) => p.id !== found.id && p.category_slug === found.category_slug
      ).slice(0, 4),
    };
  }
}

export async function submitProductReview(
  slug: string,
  payload: {
    author_name: string;
    city: string;
    rating: number;
    title: string;
    comment: string;
    order_number?: string;
  },
  token?: string
): Promise<Review> {
  return apiFetch<Review>(
    `/products/${slug}/reviews/`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    token
  );
}

export async function validateCoupon(code: string, subtotal: number) {
  return apiFetch<{
    valid: boolean;
    code: string;
    discount_amount: string;
    description: string;
  }>("/coupons/validate/", {
    method: "POST",
    body: JSON.stringify({ code, subtotal }),
  });
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  gift_note: string;
  payment_method: "RAZORPAY_DUMMY";
  coupon_code: string;
  items: { product_id: number; variant_label: string; quantity: number }[];
}

export interface CreateOrderResponse {
  order: Order;
  razorpay: {
    mode: string;
    key_id: string;
    order_id: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
  };
}

export async function createOrder(
  payload: CreateOrderPayload,
  token?: string
): Promise<CreateOrderResponse> {
  return apiFetch<CreateOrderResponse>(
    "/orders/",
    { method: "POST", body: JSON.stringify(payload) },
    token
  );
}

export async function verifyDummyPayment(
  orderNumber: string,
  outcome: "success" | "failed",
  methodUsed?: string
): Promise<{ verified: boolean; order: Order }> {
  return apiFetch<{ verified: boolean; order: Order }>(
    `/orders/${orderNumber}/verify-payment/`,
    {
      method: "POST",
      body: JSON.stringify({
        outcome,
        razorpay_payment_id: `pay_dummy_${methodUsed || "upi"}_${Date.now().toString().slice(-6)}`,
      }),
    }
  );
}

export async function trackOrder(orderNumber: string, phone?: string): Promise<Order> {
  const qs = new URLSearchParams({ order_number: orderNumber });
  if (phone) qs.set("phone", phone);
  return apiFetch<Order>(`/orders/track/?${qs.toString()}`);
}

export async function createCorporateInquiry(payload: {
  name: string;
  company_name: string;
  email: string;
  phone: string;
  estimated_boxes: number;
  occasion: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  message: string;
}): Promise<CorporateInquiry> {
  return apiFetch<CorporateInquiry>("/corporate-inquiries/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function subscribeNewsletter(email: string) {
  return apiFetch<{ subscribed: boolean }>("/newsletter/", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function sendEmailOtp(
  email: string,
  purpose: "REGISTER" | "LOGIN" = "REGISTER"
) {
  return apiFetch<{
    sent: boolean;
    email: string;
    email_mode: "smtp" | "console";
    message: string;
    dev_otp?: string;
  }>("/auth/send-otp/", {
    method: "POST",
    body: JSON.stringify({ email, purpose }),
  });
}

export async function customerLogin(payload: {
  identifier: string;
  password?: string;
  otp_code?: string;
}) {
  return apiFetch<{ access: string; refresh: string; user: UserProfile }>(
    "/auth/customer-login/",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function adminLogin(username: string, password: string) {
  return apiFetch<{ access: string; refresh: string; user: UserProfile }>(
    "/auth/admin-login/",
    {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }
  );
}

export async function loginUser(username: string, password: string) {
  return apiFetch<{ access: string; refresh: string; user: UserProfile }>(
    "/auth/login/",
    {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }
  );
}

export async function registerUser(payload: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  otp_code: string;
}) {
  return apiFetch<{ access: string; refresh: string; user: UserProfile }>(
    "/auth/register/",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function getCurrentUser(token: string) {
  return apiFetch<UserProfile>("/auth/me/", {}, token);
}

export async function getMyOrders(token: string) {
  return apiFetch<Order[]>("/my-orders/", {}, token);
}

// ---------------- Admin API ----------------

export async function getAdminStats(token: string) {
  return apiFetch<AdminStats>("/admin/stats/", {}, token);
}

export async function getAdminProducts(token: string) {
  return apiFetch<Product[]>("/admin/products/", {}, token);
}

export async function createAdminProduct(token: string, data: Partial<Product>) {
  return apiFetch<Product>(
    "/admin/products/",
    { method: "POST", body: JSON.stringify(data) },
    token
  );
}

export async function updateAdminProduct(
  token: string,
  id: number,
  data: Partial<Product>
) {
  return apiFetch<Product>(
    `/admin/products/${id}/`,
    { method: "PATCH", body: JSON.stringify(data) },
    token
  );
}

export async function deleteAdminProduct(token: string, id: number) {
  return apiFetch(`/admin/products/${id}/`, { method: "DELETE" }, token);
}

export async function getAdminOrders(token: string) {
  return apiFetch<Order[]>("/admin/orders/", {}, token);
}

export async function updateAdminOrder(
  token: string,
  id: number,
  data: { status?: string; payment_status?: string }
) {
  return apiFetch<Order>(
    `/admin/orders/${id}/`,
    { method: "PATCH", body: JSON.stringify(data) },
    token
  );
}

export async function getAdminCategories(token: string) {
  return apiFetch<Category[]>("/admin/categories/", {}, token);
}

export async function createAdminCategory(token: string, data: Partial<Category>) {
  return apiFetch<Category>(
    "/admin/categories/",
    { method: "POST", body: JSON.stringify(data) },
    token
  );
}

export async function getAdminInquiries(token: string) {
  return apiFetch<CorporateInquiry[]>("/admin/inquiries/", {}, token);
}

export async function updateAdminInquiry(
  token: string,
  id: number,
  status: string
) {
  return apiFetch<CorporateInquiry>(
    `/admin/inquiries/${id}/`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    token
  );
}

export async function getAdminCoupons(token: string) {
  return apiFetch<Coupon[]>("/admin/coupons/", {}, token);
}

export async function createAdminCoupon(token: string, data: Partial<Coupon>) {
  return apiFetch<Coupon>(
    "/admin/coupons/",
    { method: "POST", body: JSON.stringify(data) },
    token
  );
}

export async function deleteAdminCoupon(token: string, id: number) {
  return apiFetch(`/admin/coupons/${id}/`, { method: "DELETE" }, token);
}

export async function getAdminVideoReviews(token: string) {
  return apiFetch<CustomerVideoReview[]>("/admin/video-reviews/", {}, token);
}

export async function createAdminVideoReview(
  token: string,
  data: Partial<CustomerVideoReview>
) {
  return apiFetch<CustomerVideoReview>(
    "/admin/video-reviews/",
    { method: "POST", body: JSON.stringify(data) },
    token
  );
}

export async function updateAdminVideoReview(
  token: string,
  id: number,
  data: Partial<CustomerVideoReview>
) {
  return apiFetch<CustomerVideoReview>(
    `/admin/video-reviews/${id}/`,
    { method: "PATCH", body: JSON.stringify(data) },
    token
  );
}

export async function deleteAdminVideoReview(token: string, id: number) {
  return apiFetch(`/admin/video-reviews/${id}/`, { method: "DELETE" }, token);
}

export async function uploadAdminVideo(token: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/admin/upload-video/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || "Video upload failed.");
  }
  return res.json() as Promise<{ url: string; thumbnail_url: string; path: string }>;
}

export async function sendAiChatMessage(
  message: string,
  history: AiChatHistoryItem[] = [],
  cartTotal = 0
): Promise<AiChatResponse> {
  return apiFetch<AiChatResponse>("/chat/", {
    method: "POST",
    body: JSON.stringify({ message, history, cart_total: cartTotal }),
  });
}

export interface IndiaStateOption {
  name: string;
  iso_code: string;
}

export interface IndiaDistrictOption {
  name: string;
}

export async function getIndiaStates(): Promise<IndiaStateOption[]> {
  return apiFetch<IndiaStateOption[]>("/locations/states/");
}

export async function getIndiaDistricts(
  state: string
): Promise<IndiaDistrictOption[]> {
  return apiFetch<IndiaDistrictOption[]>(
    `/locations/districts/?state=${encodeURIComponent(state)}`
  );
}
