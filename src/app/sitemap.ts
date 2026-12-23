import type { MetadataRoute } from "next";
import { catalogue } from "@/lib/catalogue";
import { floors } from "@/lib/floors";
import { site } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const own = (await catalogue()).filter((p) => !p.sample);
  const paths = ["/", ...floors.map((f) => `/floor/${f.id}`), "/women", "/men", "/catalogue", "/pre-order", "/imports", ...own.map((p) => `/piece/${p.id}`)];
  return paths.map((path) => ({ url: new URL(path, site).href }));
}
