import type { MetadataRoute } from "next";
import { site } from "@/lib/seo";

// Hidden pages are marked on the page itself: a page blocked here could still be listed, as its mark would go unread.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site}/sitemap.xml` };
}
