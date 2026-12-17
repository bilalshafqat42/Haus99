import { HAUS_LOGO_PATHS } from "./hausLogoPaths";

/*
 * The HAUS 99 logo (public/brand/haus99-logo.svg), inline so it takes the
 * colour of the text around it (fill: currentColor): white in the header
 * over the hero, ink in the footer. Sized by font-size: 1em of the
 * surrounding text is about the old wordmark's cap height, so the CSS that
 * sized the text wordmark sizes the logo the same way.
 */
export default function HausLogo({ className = "" }) {
  return (
    <svg className={`haus-logo ${className}`} viewBox="0 0 300 74" fill="currentColor" aria-hidden="true" focusable="false">
      {HAUS_LOGO_PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
