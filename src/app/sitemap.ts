import type { MetadataRoute } from "next";
import { floors } from "@/lib/floors";
import { pieces } from "@/lib/pieces";
import { listPieces, site } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...floors.map((f) => `/floor/${f.id}`), "/women", "/men", "/catalogue", "/pre-order", "/imports", ...(listPieces ? pieces.map((p) => `/piece/${p.id}`) : [])];
  return paths.map((path) => ({ url: new URL(path, site).href }));
}
