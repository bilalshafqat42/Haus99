/*
 * Search engines and AI crawlers are kept out of HAUS 99 by default, on live
 * and staging alike. To let search engines in later, set SEARCH_INDEXING=on
 * in Render for the live service only. Staging (a "stg-" address) is never
 * indexed, whatever the setting.
 *
 * Plain .mjs with no imports, so next.config.mjs can use it too.
 */
function deploymentIsStaging() {
  try {
    const raw = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || "").trim();
    return raw !== "" && new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase().startsWith("stg-");
  } catch {
    return false;
  }
}

export function searchIndexingAllowed() {
  return !deploymentIsStaging() && (process.env.SEARCH_INDEXING || "").trim().toLowerCase() === "on";
}

// Sent as the X-Robots-Tag header and the meta robots tag when indexing is off.
export const NOINDEX_DIRECTIVES = "noindex, nofollow, noarchive, nosnippet, noimageindex";

/*
 * AI crawlers: named in robots.txt and, because robots.txt is only a request,
 * refused outright by proxy.js (403). Kept out even if search indexing is
 * opened later; AI_CRAWLERS=on in Render lets them in.
 *
 * Not on this list, on purpose: Google Ads and Meta ad review (AdsBot-Google,
 * facebookexternalhit) and link previews (WhatsApp, LinkedIn, Slack, X), so
 * ads keep running and shared links keep their preview card.
 */
export const AI_CRAWLERS = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot",
  "ClaudeBot", "Claude-User", "Claude-SearchBot", "Claude-Web", "anthropic-ai",
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Google-CloudVertexBot", "Applebot-Extended",
  "CCBot", "Bytespider", "Amazonbot", "meta-externalagent", "meta-externalfetcher", "FacebookBot",
  "cohere-ai", "cohere-training-data-crawler", "MistralAI-User", "DuckAssistBot", "YouBot",
  "Diffbot", "AI2Bot", "Ai2Bot-Dolma", "omgili", "omgilibot", "Timpibot", "PanguBot", "ImagesiftBot", "img2dataset",
];

// Robots-only tokens: no crawler sends these as its user agent
const TOKEN_ONLY = new Set(["Google-Extended", "Applebot-Extended"]);
const AI_PATTERN = new RegExp(AI_CRAWLERS.filter((n) => !TOKEN_ONLY.has(n)).map((n) => n.replace(/[-.]/g, "\\$&")).join("|"), "i");

export function aiCrawlersAllowed() {
  return (process.env.AI_CRAWLERS || "").trim().toLowerCase() === "on";
}

/** True for a request from a known AI crawler, while they are kept out. */
export function isBlockedAiCrawler(userAgent = "") {
  return !aiCrawlersAllowed() && AI_PATTERN.test(userAgent);
}
