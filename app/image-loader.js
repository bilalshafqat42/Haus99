/*
 * Every next/image goes through Cloudflare's image resizing on the site's own
 * address (/cdn-cgi/image/...), not through the Render server.
 *
 * Why (11 December 2026): Cloudflare did not cache /_next/image, so every
 * visitor's images came from the Render server, which re-encoded each size
 * after every deploy or restart (its cache is on a disk that is wiped). That
 * made images slow to appear and could stall the server. Cloudflare resizes
 * once, caches the result at its edge for every later visitor, and picks AVIF,
 * WebP or JPEG per browser (format=auto). It never enlarges past the original.
 *
 * Needs Image Transformations switched on for the refinedubai.com zone in
 * Cloudflare (it is, as of this change). Outside production (next dev), or
 * with NEXT_PUBLIC_IMAGE_CDN=off at build time, the original file is used
 * as is, because /cdn-cgi/ only exists behind Cloudflare.
 */
const enabled = process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_IMAGE_CDN !== "off";

export default function cloudflareImageLoader({ src, width, quality }) {
  // SVG logos are already sharp at any size
  if (/\.svg(?:[?#]|$)/i.test(src)) return src;
  // Without Cloudflare: the original file. The width rides along as a query
  // the file server ignores, so next dev doesn't flag the loader as ignoring it.
  if (!enabled) return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  const options = `width=${width},quality=${quality || 75},format=auto`;
  // Local files as a path on this site; panel images as their full https address
  return `/cdn-cgi/image/${options}/${src.startsWith("/") ? src.slice(1) : src}`;
}
