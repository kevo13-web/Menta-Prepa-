import type { MetadataRoute } from "next";

const BASE = "https://menta-prepa.vercel.app";
const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/planning", priority: 0.9 },
  { path: "/fiches", priority: 0.8 },
  { path: "/coaching", priority: 0.8 },
  { path: "/conseils", priority: 0.8 },
  { path: "/tarifs", priority: 0.8 },
  { path: "/faq", priority: 0.7 },
  { path: "/focus", priority: 0.5 },
  { path: "/mentions-legales", priority: 0.2 },
  { path: "/conditions", priority: 0.2 },
  { path: "/confidentialite", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, priority }) => ({ url: `${BASE}${path}`, changeFrequency: "monthly", priority }));
}
