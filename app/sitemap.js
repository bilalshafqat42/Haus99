import { getSiteUrl } from "./site-url";
import { searchIndexingAllowed } from "./indexing.mjs";

export default function sitemap() {
  // Nothing is listed while the site is hidden from search.
  if (!searchIndexingAllowed()) return [];
  return [{ url: `${getSiteUrl()}/`, changeFrequency: "weekly", priority: 1 }];
}
