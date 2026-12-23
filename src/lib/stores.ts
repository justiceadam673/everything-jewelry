export const stores = [
  { name: "Alibaba", host: /(^|\.)alibaba\.com$/, example: "https://www.alibaba.com/product-detail/gold-ring" },
  { name: "1688", host: /(^|\.)1688\.com$/, example: "https://detail.1688.com/offer/gold-ring.html" },
  { name: "AliExpress", host: /(^|\.)aliexpress\.(com|us|ru)$/, example: "https://www.aliexpress.com/item/gold-ring.html" },
  { name: "Shopify", host: /(^|\.)myshopify\.com$/, example: "https://a-jeweler.myshopify.com/products/gold-ring" },
  { name: "Jumia", host: /(^|\.)jumia\.(com\.[a-z]{2}|co\.[a-z]{2}|[a-z]{2})$/, example: "https://www.jumia.com.ng/gold-ring.html" },
  { name: "Temu", host: /(^|\.)temu\.com$/, example: "https://www.temu.com/gold-ring.html" },
] as const;

/** The marketplace a pasted link belongs to, or null when it is not one we know. */
export function storeFor(link: string) {
  const text = link.trim();
  if (!text) return null;
  try {
    const { hostname } = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return stores.find((s) => s.host.test(hostname.toLowerCase())) ?? null;
  } catch {
    return null;
  }
}
