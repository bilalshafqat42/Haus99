import { getSiteUrl } from "./site-url";
import { searchIndexingAllowed } from "./indexing.mjs";

export default function robots() {
  if (searchIndexingAllowed()) {
    return {
      rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
      sitemap: `${getSiteUrl()}/sitemap.xml`,
    };
  }
  // Hidden: every crawler is refused everything, search engines (Google,
  // Bing, Yandex, Baidu, DuckDuckGo and the rest) and AI platforms (GPTBot,
  // ClaudeBot, PerplexityBot, Google-Extended, CCBot and the rest) alike.
  // Pages also carry a noindex header and meta tag; old results already
  // listed are removed through Google Search Console and Bing Webmaster Tools.
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
