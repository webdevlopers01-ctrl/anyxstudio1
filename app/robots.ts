import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/", "/login/", "/auth/", "/customer/", "/dashboard/", "/cart/"] },
    ],
    sitemap: "https://www.anyxstudio.in/sitemap.xml",
    host: "https://www.anyxstudio.in",
  };
}
