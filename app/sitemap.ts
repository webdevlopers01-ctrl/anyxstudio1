import type { MetadataRoute } from "next";

const base = "https://www.anyxstudio.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/portfolio", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/shop", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
  ];
  return pages.map((page) => ({
    url: page.path ? `${base}${page.path}` : `${base}/`,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
