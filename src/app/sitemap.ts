import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { unitHref, units } from "@/data/units";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...units.map((u) => unitHref(u.slug))].map((path) => ({ url: `${site.url}${path}` }));
}
