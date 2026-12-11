import { getGtmId } from "./app/gtm.mjs";

const isDev = process.env.NODE_ENV !== "production";

/*
 * Where images edited in the Refine Admin panel are served from (its media
 * host), comma-separated bare hostnames. Read at build time.
 */
const imageHosts = (process.env.IMAGE_HOSTS ?? "media.refinedubai.com")
  .split(",")
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

/*
 * Content-Security-Policy, matched to what the page really loads: its own
 * scripts, styles, fonts and images (the fonts are self-hosted by
 * next/font), plus Mapbox for the location map: styles, tiles, sprites and
 * glyphs from api.mapbox.com, telemetry to events.mapbox.com, and tile
 * workers from blob: URLs (the same allowances as the Eden House site).
 * 'unsafe-inline' for scripts and styles because Next's hydration and
 * mapbox-gl need it without a per-request nonce, and a nonce would end
 * static rendering.
 *
 * With NEXT_PUBLIC_GTM_ID set, Google Tag Manager and Google Analytics 4 are
 * allowed too (Google's published CSP list for GTM and GA4). Tags for other
 * services added inside GTM need their own hosts added here.
 */
const gtm = getGtmId()
  ? {
      script: " https://www.googletagmanager.com https://*.googletagmanager.com",
      img: " https://www.googletagmanager.com https://*.google-analytics.com https://*.googletagmanager.com",
      connect: " https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
    }
  : { script: "", img: "", connect: "" };

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${gtm.script}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://api.mapbox.com${imageHosts.map((host) => ` https://${host}`).join("")}${gtm.img}`,
  "font-src 'self' data:",
  `connect-src 'self' https://api.mapbox.com https://events.mapbox.com${gtm.connect}${isDev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Production only: on plain-http localhost Safari would upgrade every asset to https.
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const NOINDEX = { key: "X-Robots-Tag", value: "noindex, nofollow" };

// The deployment's own address (SITE_URL, or Render's onrender.com address
// until it is set) starts "stg-": this is staging, never to be indexed.
function siteUrlIsStaging() {
  try {
    const raw = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || "").trim();
    return raw !== "" && new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase().startsWith("stg-");
  } catch {
    return false;
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: imageHosts.map((hostname) => ({ protocol: "https", hostname })),
    // WebP only (11 December 2026 audit). AVIF was smaller but takes about
    // three times longer to encode, and the Render server encodes every size
    // again after each deploy or restart (its image cache is on a disk that
    // is wiped). On a cold server the hero took about 7 seconds for one
    // phone visitor, and a few visitors at once stalled the server until
    // Render restarted it. Every current browser supports WebP, and one
    // format per URL also lets Cloudflare cache /_next/image safely (its
    // cache ignores the Accept header a second format would depend on).
    formats: ["image/webp"],
    // 75 for logos and small images, 90 for the photos (hero, renders,
    // residences, amenities): fine detail such as window frames showed
    // compression blocks at 75 on high-resolution screens.
    qualities: [75, 90],
    // Next's defaults plus 1440, 2560 and 2880: a full-width image on a 1440px
    // retina laptop picks 2880 instead of jumping to 3840 (about 40% fewer pixels).
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048, 2560, 2880, 3840],
  },
  poweredByHeader: false,
  // Security headers for every response.
  headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          // HTTPS only, for two years. Ignored on plain-HTTP localhost.
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
      // Staging is never indexed: by the address a request came to...
      { source: "/:path*", has: [{ type: "host", value: "stg-.*" }], headers: [NOINDEX] },
      // ...and by the deployment's own address.
      ...(siteUrlIsStaging() ? [{ source: "/:path*", headers: [NOINDEX] }] : []),
    ];
  },
  experimental: {
    agentFeedback: true,
    // One page with a small stylesheet: ship the CSS inside the HTML so the
    // first paint does not wait for a separate, render-blocking request.
    inlineCss: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
