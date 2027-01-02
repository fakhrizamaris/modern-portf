import type { MetadataRoute } from "next";
import { languages, slugs } from "@/data/portfolio";
export default function sitemap(): MetadataRoute.Sitemap {
  return languages.flatMap((lang) =>
    ["", "/projects", ...slugs.map((slug) => "/projects/" + slug)].map(
      (path) => ({ url: "https://fakhridjamaris.my.id/" + lang + path }),
    ),
  );
}
