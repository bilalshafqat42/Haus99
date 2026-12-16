import { getSiteUrl } from "./site-url";

/*
 * Staging is recognised the way the admin panel and the other Refine sites
 * recognise it: by a hostname starting "stg-" (stg-haus99.refinedubai.com,
 * or stg-house99.onrender.com before SITE_URL is set). Used for the chat's
 * demo mode. Search indexing is decided in app/indexing.mjs.
 */
export function isStagingSite() {
  try {
    return new URL(getSiteUrl()).hostname.toLowerCase().startsWith("stg-");
  } catch {
    return false;
  }
}
