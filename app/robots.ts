import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/account", "/dashboard", "/auth/callback"] },
    sitemap: "https://menta-prepa.vercel.app/sitemap.xml",
  };
}
