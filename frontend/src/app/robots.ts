import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/collections/", "/products/", "/corporate-gifting", "/our-story"],
        disallow: ["/admin", "/checkout", "/account", "/order-success/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
