import { Inter, Archivo } from "next/font/google";
import localFont from "next/font/local";
import { getSiteUrl } from "./site-url";
import { searchIndexingAllowed } from "./indexing.mjs";
import { getGtmId } from "./gtm.mjs";
import GoogleTagManager from "./components/GoogleTagManager";
import CookieBanner from "./components/cookies/CookieBanner";
import Haus99Loader from "./components/loader/Haus99Loader";
import { LOADER_SCRIPT } from "./components/loader/keys.mjs";
import { CONSENT_DECIDED_SCRIPT } from "./components/cookies/keys.mjs";
import "./globals.css";

// Headings: Butler (Light for headlines, Medium available for emphasis)
const display = localFont({
  src: [
    { path: "./fonts/Butler-Light.woff2", weight: "300", style: "normal" },
    { path: "./fonts/Butler-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

// Paragraphs: Inter 18pt Light, the exact cut used in the design
const body = localFont({
  src: "./fonts/Inter-18pt-Light.woff2",
  weight: "300",
  variable: "--font-body",
  display: "swap",
});

// Labels, figures and navigation (the heavier Inter weights)
const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Calls to action, eyebrows and the stats labels (Regular 400)
const cta = Archivo({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-cta",
  display: "swap",
});


const title = "HAUS 99 | 99 Private Residences in Jumeirah Village Triangle";
const description =
  "Studios to four-bedroom townhouses in Jumeirah Village Triangle, Dubai, from AED 594,000. 30/70 payment plan, handover Q4 2028. Developed by Hausen, powered by Refine.";
const shareImage = { url: "/images/og-share.jpg", width: 1200, height: 630, alt: "HAUS 99, Jumeirah Village Triangle" };

/** @type {import("next").Metadata} */
export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "HAUS 99",
    locale: "en_AE",
    title: "HAUS 99 | A Collection Apart",
    description: "99 private residences in Jumeirah Village Triangle, Dubai. Handover Q4 2028.",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "HAUS 99 | A Collection Apart",
    description: "99 private residences in Jumeirah Village Triangle, Dubai. Handover Q4 2028.",
    images: [shareImage.url],
  },
  // Hidden from search engines and AI crawlers unless SEARCH_INDEXING=on (see app/indexing.mjs).
  ...(searchIndexingAllowed()
    ? {}
    : {
        robots: {
          index: false,
          follow: false,
          nocache: true,
          googleBot: { index: false, follow: false, noimageindex: true, "max-snippet": 0, "max-image-preview": "none", "max-video-preview": 0 },
        },
      }),
};

/** @type {import("next").Viewport} */
export const viewport = {
  themeColor: "#5b6147",
};

const fontVars = [display, body, sans, cta].map((f) => f.variable).join(" ");

export default function RootLayout({ children }) {
  return (
    // The pre-paint scripts below add classes and attributes to <html> (the
    // preloader, cookie choice) before React hydrates: expected, not a bug
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <body>
        {/* Before first paint: hide the preloader for a session that has seen it,
            and mark a visitor who has already answered the cookie banner */}
        <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT + CONSENT_DECIDED_SCRIPT }} />
        <Haus99Loader />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
        <CookieBanner />
        <GoogleTagManager id={getGtmId()} />
      </body>
    </html>
  );
}
