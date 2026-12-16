import { getSiteUrl } from "./site-url";
import { searchIndexingAllowed } from "./indexing.mjs";

export default function robots() {
  if (searchIndexingAllowed()) {
    return {
      rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }],
      sitemap: `${getSiteUrl()}/sitemap.xml`,
    };
  }
  // Hidden. Google and Bing may still fetch pages, only so they read the
  // noindex tag and drop anything they listed before; robots.txt alone would
  // leave old results showing. Every other crawler, AI bots included
  // (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot and the rest),
  // falls under "*" and is refused everything.
  return {
    rules: [
      { userAgent: ["Googlebot", "Bingbot"], allow: "/" },
      { userAgent: "*", disallow: "/" },
    ],
  };
}
