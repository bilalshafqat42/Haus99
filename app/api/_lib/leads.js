/*
 * Shared by the lead endpoints (register-interest form, chat widget, chat
 * viewing slot): body reading with a size cap, the visitor's address, a
 * per-visitor limit, and delivery to the Refine Admin panel.
 *
 * `_lib` is a private folder: Next.js does not turn it into a route.
 */

import { isStagingSite } from "../../staging";

/*
 * Chat demo mode: on staging the chat's leads and call-back bookings are
 * answered with a demo reference and sent nowhere, so the flow can be shown
 * end to end without fake leads reaching Sales. Set CHAT_LEADS_LIVE=1 in
 * Render to send staging chat leads to the panel. Never on the live site.
 */
export function chatDemoMode() {
  return isStagingSite() && process.env.CHAT_LEADS_LIVE !== "1";
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_CHARS = /^\+?[0-9 ()-]{7,20}$/;
export const FALLBACK = "Please call 800 REFINE (733463) or email sales@refinedubai.com.";

/** A phone number with 7 to 15 digits, in the characters a person types. */
export function validPhone(value) {
  const digits = value.replace(/\D/g, "").length;
  return PHONE_CHARS.test(value) && digits >= 7 && digits <= 15;
}

/*
 * The per-visitor limit is per server instance and in memory, so it only
 * slows casual abuse. Before launch, add bot protection at the edge (for
 * example Cloudflare Turnstile or the host's rate limiting). Each endpoint
 * gets its own limiter, so a visitor who has just sent an enquiry can still
 * book a viewing slot.
 */
export function createRateLimiter({ windowMs = 10 * 60 * 1000, max = 5, maxTracked = 5000 } = {}) {
  const hits = new Map();
  return function rateLimited(ip) {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.delete(ip); // re-inserted last, so the Map stays in order of last use
    hits.set(ip, recent);
    if (hits.size > maxTracked) {
      // Drop the least recently seen addresses rather than everyone's history
      for (const key of hits.keys()) {
        if (hits.size <= maxTracked * 0.9) break;
        hits.delete(key);
      }
    }
    return recent.length > max;
  };
}

/*
 * JSON only (13 November 2026 audit). A plain form or text/plain post needs
 * no CORS preflight, so any other website could make its visitors' browsers
 * submit here; the site itself always sends JSON. Refuses anything over
 * maxBytes before reading it all. Returns { response } to send back as is,
 * or { body } (a plain object).
 */
export async function readLeadJson(request, maxBytes = 8 * 1024) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return { response: Response.json({ error: "Invalid request." }, { status: 415 }) };
  }
  const declared = Number(request.headers.get("content-length"));
  if (declared > maxBytes) return { response: Response.json({ error: "Invalid request." }, { status: 413 }) };

  const reader = request.body?.getReader();
  let body = null;
  if (reader) {
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => {});
        return { response: Response.json({ error: "Invalid request." }, { status: 413 }) };
      }
      chunks.push(value);
    }
    try {
      body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { response: Response.json({ error: "Invalid request." }, { status: 400 }) };
  }
  return { body };
}

/*
 * The visitor's address for the rate limit. Render sits behind Cloudflare,
 * which sets CF-Connecting-IP itself (a visitor cannot fake it). The first
 * X-Forwarded-For entry can be typed by the visitor, so it is not trusted;
 * the last one, added by the proxy, is the fallback.
 */
export function clientIp(headers) {
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const forwarded = headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean);
  return forwarded?.at(-1) || "unknown";
}

/** A string field, trimmed and capped; anything else becomes "". */
export function text(value, max = 200) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** UTM tags from the page address, when the client passes them on. */
export function utmFrom(body) {
  const utm = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const value = text(body[key]);
    if (value) utm[key] = value;
  }
  return utm;
}

/*
 * The chat's campaign attribution (as the Movenpick chat sends it): the UTM
 * tags, the ad click IDs (Google, Meta, Microsoft) and the page the chat was
 * used on. The page must be an http(s) address; anything else is dropped.
 */
export function attributionFrom(body) {
  const fields = utmFrom(body);
  for (const key of ["gclid", "fbclid", "msclkid"]) {
    const value = text(body[key]);
    if (value) fields[key] = value;
  }
  const pageUrl = text(body.page_url, 500);
  if (/^https?:\/\/[^\s]+$/i.test(pageUrl)) fields.page_url = pageUrl;
  return fields;
}

/*
 * To the Refine Admin panel's Leads page (POST /api/v1/leads), with the same
 * site key the site reads its content with. The panel stores the lead and
 * routes it (email, CRM webhook) as set in Website Settings. Besides the
 * contact fields it keeps reference, slotLabel, unitType, budgetBracket,
 * searchStage, userType, company, language and formSource as their own
 * columns. Returns null when the panel is not configured; true or false
 * otherwise.
 */
export async function sendLeadToPanel(lead, ip) {
  const baseUrl = process.env.CONTENT_API_URL?.trim();
  const token = process.env.CONTENT_API_TOKEN?.trim();
  if (!baseUrl || !token) return null;

  const res = await fetch(`${baseUrl.replace(/\/+$/, "")}/api/v1/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      // The visitor's address, for the panel's per-visitor limit.
      ...(ip && ip !== "unknown" ? { "X-Client-IP": ip } : {}),
    },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);

  // Status only, never the body: it could echo the visitor's details.
  if (!res?.ok) console.error("Panel lead submission failed:", res?.status ?? "no response");
  return Boolean(res?.ok);
}

/** A short reference the visitor can quote, e.g. H99-LZ4K2Q-7F3A. */
export function newLeadReference() {
  const random = Array.from(crypto.getRandomValues(new Uint8Array(2)), (b) => b.toString(16).padStart(2, "0")).join("");
  return `H99-${Date.now().toString(36).toUpperCase()}-${random.toUpperCase()}`;
}
