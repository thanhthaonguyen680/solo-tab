import type { MetadataRoute } from "next";
import { site } from "@/config/site";

/** /robots.txt — cho bot đọc mọi trang công khai, chừa trang quản trị và API; chỉ chỗ sitemap */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
