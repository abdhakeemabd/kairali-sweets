import catalogJson from "./kairali-catalog.json";
import type {
  Category,
  CustomerVideoReview,
  HomePayload,
  Product,
  Review,
} from "./types";

interface CatalogCategoryItem {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  image_url: string;
  display_order: number;
  seo_title?: string;
  seo_description?: string;
}

interface CatalogProductItem {
  category_slug: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  price: string;
  compare_at_price: string | null;
  weight_label: string;
  variants: { label: string; price: number; compare_at_price?: number }[];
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
  rating: string;
  review_count: number;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
}

const rawCategories = (catalogJson as { categories: CatalogCategoryItem[] }).categories;
const rawProducts = (catalogJson as { products: CatalogProductItem[] }).products;

const countByCategory = rawProducts.reduce<Record<string, number>>((acc, item) => {
  acc[item.category_slug] = (acc[item.category_slug] || 0) + 1;
  return acc;
}, {});

export const FALLBACK_CATEGORIES: Category[] = rawCategories.map((c, idx) => ({
  id: idx + 1,
  name: c.name,
  slug: c.slug,
  tagline: c.tagline,
  description: c.description,
  image_url: c.image_url,
  display_order: c.display_order,
  is_active: true,
  seo_title: c.seo_title,
  seo_description: c.seo_description,
  product_count:
    c.slug === "festive-editions"
      ? rawProducts.filter((p) => p.is_festive).length
      : countByCategory[c.slug] || 0,
}));

const categoryBySlug = new Map(FALLBACK_CATEGORIES.map((c) => [c.slug, c]));

export const FALLBACK_PRODUCTS: Product[] = rawProducts.map((p, idx) => {
  const cat = categoryBySlug.get(p.category_slug) || FALLBACK_CATEGORIES[0];
  const priceNum = Number(p.price);
  const compareNum = p.compare_at_price ? Number(p.compare_at_price) : null;
  const discountPercent =
    compareNum && compareNum > priceNum
      ? Math.round(((compareNum - priceNum) / compareNum) * 100)
      : 0;

  return {
    id: idx + 1,
    category: cat.id,
    category_name: cat.name,
    category_slug: cat.slug,
    title: p.title,
    slug: p.slug,
    subtitle: p.subtitle,
    description: p.description,
    price: p.price,
    compare_at_price: p.compare_at_price,
    discount_percent: discountPercent,
    weight_label: p.weight_label,
    variants: p.variants,
    badge: p.badge,
    ingredients: p.ingredients,
    shelf_life: p.shelf_life,
    allergens: p.allergens,
    highlights: p.highlights,
    image_url: p.image_url,
    gallery_urls: p.gallery_urls,
    stock: p.stock,
    is_bestseller: p.is_bestseller,
    is_trending: p.is_trending,
    is_festive: p.is_festive,
    is_deal: p.is_deal,
    is_active: true,
    rating: p.rating,
    review_count: p.review_count,
    seo_title: p.seo_title,
    seo_description: p.seo_description,
    seo_keywords: p.seo_keywords,
  };
});

const productBySlug = new Map(FALLBACK_PRODUCTS.map((p) => [p.slug, p]));

export const FALLBACK_REVIEWS: Review[] = [
  {
    id: 1,
    product: productBySlug.get("24-variety-premium-kozhikoden-halwa-box")?.id || 1,
    product_title: "24 Variety Premium Kozhikoden Halwa Box",
    product_slug: "24-variety-premium-kozhikoden-halwa-box",
    author_name: "Chef Vikram Nair",
    city: "Kochi",
    rating: 5,
    title: "Spot-on Kozhikode authenticity without the grease",
    comment:
      "All 24 Kozhikoden varieties tasted fresh and rich with zero oiliness on the fingers. Stunning presentation for gifting.",
    is_featured: true,
    created_at: "2026-11-15T10:00:00Z",
  },
  {
    id: 2,
    product: productBySlug.get("pistachio-kunafa-2")?.id || 2,
    product_title: "Pistachio kunafa",
    product_slug: "pistachio-kunafa-2",
    author_name: "Meera Krishnan",
    city: "Bengaluru",
    rating: 5,
    title: "Showstopper dessert at our dinner party",
    comment:
      "The crunch of pistachio kunafa paired with soft Malabar halwa is unreal. Everyone asked where we ordered it from!",
    is_featured: true,
    created_at: "2026-11-18T10:00:00Z",
  },
  {
    id: 3,
    product: productBySlug.get("omani-black-halwa")?.id || 3,
    product_title: "Omani Black Halwa",
    product_slug: "omani-black-halwa",
    author_name: "Arjun Varma",
    city: "Mumbai",
    rating: 5,
    title: "Rich caramelised depth just like Calicut's best",
    comment:
      "Generous cashews, velvety bite, and arrived neatly vacuum-sealed in Mumbai within 48 hours.",
    is_featured: true,
    created_at: "2026-11-20T10:00:00Z",
  },
  {
    id: 4,
    product:
      productBySlug.get("12-premium-varieties-of-authentic-kozhikoden-halwa")?.id || 4,
    product_title: "12 Premium Varieties of Authentic Kozhikoden Halwa",
    product_slug: "12-premium-varieties-of-authentic-kozhikoden-halwa",
    author_name: "Roshni Mathew",
    city: "Chennai",
    rating: 5,
    title: "Ordered 60 assorted boxes for our team",
    comment:
      "Every single flavour from tender coconut to dry fruit halwa was fresh and well balanced. Zero preservatives was a huge plus.",
    is_featured: true,
    created_at: "2026-11-22T10:00:00Z",
  },
];

export const FALLBACK_VIDEO_REVIEWS: CustomerVideoReview[] = [
  {
    id: 1,
    title: "Kairali Sweets Reel #1",
    customer_name: "Kairali Customer Review #1",
    city: "Kozhikode",
    quote: "",
    thumbnail_url: "",
    video_url: "",
    instagram_url: "https://www.instagram.com/p/C-Ce0Xmpsst/",
    product: productBySlug.get("24-variety-premium-kozhikoden-halwa-box")?.id || 1,
    product_title: "24 Variety Premium Kozhikoden Halwa Box",
    product_slug: "24-variety-premium-kozhikoden-halwa-box",
    rating: 5,
    display_order: 1,
    is_active: true,
  },
  {
    id: 2,
    title: "Kairali Sweets Reel #2",
    customer_name: "Kairali Customer Review #2",
    city: "Kerala",
    quote: "",
    thumbnail_url: "",
    video_url: "",
    instagram_url: "https://www.instagram.com/p/DP5p3E8k7St/",
    product: productBySlug.get("pistachio-kunafa-2")?.id || 2,
    product_title: "Pistachio kunafa",
    product_slug: "pistachio-kunafa-2",
    rating: 5,
    display_order: 2,
    is_active: true,
  },
  {
    id: 3,
    title: "Kairali Sweets Reel #3",
    customer_name: "Kairali Customer Review #3",
    city: "Kochi",
    quote: "",
    thumbnail_url: "",
    video_url: "",
    instagram_url: "https://www.instagram.com/p/DRju04BDGya/",
    product: productBySlug.get("omani-black-halwa")?.id || 3,
    product_title: "Omani Black Halwa",
    product_slug: "omani-black-halwa",
    rating: 5,
    display_order: 3,
    is_active: true,
  },
  {
    id: 4,
    title: "Kairali Sweets Reel #4",
    customer_name: "Kairali Customer Review #4",
    city: "Bengaluru",
    quote: "",
    thumbnail_url: "",
    video_url: "",
    instagram_url: "https://www.instagram.com/p/DI_UFU0zNb7/",
    product: productBySlug.get("tender-coconut-halwa")?.id || 4,
    product_title: "Tender Coconut Halwa",
    product_slug: "tender-coconut-halwa",
    rating: 5,
    display_order: 4,
    is_active: true,
  },
  {
    id: 5,
    title: "Kairali Sweets Reel #5",
    customer_name: "Kairali Customer Review #5",
    city: "Chennai",
    quote: "",
    thumbnail_url: "",
    video_url: "",
    instagram_url: "https://www.instagram.com/p/DFUaySjv9Gp/",
    product:
      productBySlug.get("12-premium-varieties-of-authentic-kozhikoden-halwa")?.id || 5,
    product_title: "12 Premium Varieties of Authentic Kozhikoden Halwa",
    product_slug: "12-premium-varieties-of-authentic-kozhikoden-halwa",
    rating: 5,
    display_order: 5,
    is_active: true,
  },
  {
    id: 6,
    title: "Kairali Sweets Reel #6",
    customer_name: "Kairali Customer Review #6",
    city: "Kozhikode",
    quote: "",
    thumbnail_url: "",
    video_url: "",
    instagram_url: "https://www.instagram.com/p/DDV-ElUPZdk/",
    product: productBySlug.get("6-varieties-of-delicious-calicut-halwa")?.id || 6,
    product_title: "6 Varieties of Delicious Calicut Halwa",
    product_slug: "6-varieties-of-delicious-calicut-halwa",
    rating: 5,
    display_order: 6,
    is_active: true,
  },
];

export const FALLBACK_HOME: HomePayload = {
  categories: FALLBACK_CATEGORIES,
  bestsellers: FALLBACK_PRODUCTS.filter((p) => p.is_bestseller).slice(0, 8),
  trending: FALLBACK_PRODUCTS.filter((p) => p.is_trending).slice(0, 8),
  festive: FALLBACK_PRODUCTS.filter((p) => p.is_festive).slice(0, 6),
  deals: FALLBACK_PRODUCTS.filter((p) => p.is_deal).slice(0, 6),
  featured_reviews: FALLBACK_REVIEWS,
  video_reviews: FALLBACK_VIDEO_REVIEWS,
  metrics: {
    happy_customers: "1,25,000+",
    halwa_varieties: FALLBACK_PRODUCTS.length,
    preservatives: "0%",
    rating: "4.9",
  },
};
