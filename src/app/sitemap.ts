import { type MetadataRoute } from "next";

import { SITE_URL, tools } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    ...tools.map(({ slug }) => ({ url: `${SITE_URL}/${slug}` })),
  ];
}
