import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { tours } from "@/lib/tours";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/turlar", "/araclarimiz", "/hakkimizda", "/galeri", "/iletisim"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...tours.map((t) => ({ url: `${site.url}/turlar/${t.slug}`, changeFrequency: "monthly" as const, priority: 0.9 })),
  ];
}
