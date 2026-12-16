export interface Category {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  image_url: string;
  display_order: number;
  is_active: boolean;
  seo_title?: string;
  seo_description?: string;
  product_count?: number;
}

export interface ProductVariant {
  label: string;
  price: number;
  compare_at_price?: number;
}

export interface Review {
  id: number;
  product: number;
  product_title?: string;
  product_slug?: string;
  author_name: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  is_featured: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  category: number;
  category_name: string;
  category_slug: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  price: string;
  compare_at_price: string | null;
  discount_percent: number;
  weight_label: string;
  variants: ProductVariant[];
  badge: string;
  ingredients: string;
  shelf_life: string;
  allergens: string;
  highlights: string[];
  image_url: string;
  gallery_urls: string[];
  stock: number;
  is_bestseller: boolean;
  is_trending: boolean;
  is_festive: boolean;
  is_deal: boolean;
  is_active: boolean;
  rating: string;
  review_count: number;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  created_at?: string;
  reviews?: Review[];
  related_products?: Product[];
}

export interface CustomerVideoReview {
  id: number;
  title: string;
  customer_name: string;
  city: string;
  quote: string;
  thumbnail_url: string;
  video_url: string;
  instagram_url: string;
  product: number | null;
  product_title?: string;
  product_slug?: string;
  rating: number;
  display_order: number;
  is_active: boolean;
}

export interface HomePayload {
  categories: Category[];
  bestsellers: Product[];
  trending: Product[];
  festive: Product[];
  deals: Product[];
  featured_reviews: Review[];
  video_reviews?: CustomerVideoReview[];
  metrics: {
    happy_customers: string;
    halwa_varieties: number;
    preservatives: string;
    rating: string;
  };
}

export interface CartItem {
  productId: number;
  slug: string;
  title: string;
  image_url: string;
  variantLabel: string;
  unitPrice: number;
  compareAtPrice?: number;
  quantity: number;
}

export interface OrderItem {
  id: number;
  product: number | null;
  product_title: string;
  variant_label: string;
  unit_price: string;
  quantity: number;
  line_total: string;
}

export interface Order {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  gift_note: string;
  subtotal: string;
  shipping_fee: string;
  discount_amount: string;
  total_amount: string;
  coupon_code: string;
  status: "PENDING" | "CONFIRMED" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  payment_method: "RAZORPAY_DUMMY";
  payment_status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  razorpay_order_id: string;
  razorpay_payment_id: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
}

export interface CorporateInquiry {
  id: number;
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
  status: "NEW" | "CONTACTED" | "QUOTED" | "CLOSED";
  created_at: string;
}

export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: "PERCENT" | "FLAT";
  discount_value: string;
  min_order_amount: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminStats {
  kpis: {
    total_revenue: number;
    total_orders: number;
    pending_orders: number;
    low_stock_products: number;
    total_products: number;
    new_inquiries: number;
  };
  recent_orders: Order[];
  category_breakdown: {
    id: number;
    name: string;
    slug: string;
    product_count: number;
  }[];
}

export interface AiChatCta {
  label: string;
  href: string;
}

export interface AiChatResponse {
  reply: string;
  products: Product[];
  suggestions: string[];
  cta: AiChatCta | null;
}

export interface AiChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}
