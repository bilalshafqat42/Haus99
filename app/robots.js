import { getSiteUrl } from "./site-url";
import { AI_CRAWLERS, aiCrawlersAllowed, searchIndexingAllowed } from "./indexing.mjs";

export default function robots() {
  // AI crawlers by name, for those that only obey a group naming them
  // (proxy.js also refuses them outright)
  const ai = aiCrawlersAllowed() ? [] : [{ userAgent: AI_CRAWLERS, disallow: "/" }];
  if (searchIndexingAllowed()) {
    return {
      rules: [...ai, { userAgent: "*", allow: "/", disallow: "/api/" }],
      sitemap: `${getSiteUrl()}/sitemap.xml`,
    };
  }
  // Hidden: every crawler is refused everything, search engines (Google,
  // Bing, Yandex, Baidu, DuckDuckGo and the rest) and AI platforms alike.
  // Pages also carry a noindex header and meta tag; old results already
  // listed are removed through Google Search Console and Bing Webmaster Tools.
  return { rules: [...ai, { userAgent: "*", disallow: "/" }] };
}
