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
