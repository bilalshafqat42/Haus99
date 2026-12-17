"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { googleConsentState, readConsent, subscribeToConsent } from "./cookies/consent";

/*
 * Google Tag Manager, only when NEXT_PUBLIC_GTM_ID is set (see app/gtm.mjs)
 * and only once the visitor has accepted analytics cookies in the banner.
 * The Consent Mode default (ads granted only with marketing consent) is set
 * first, so every tag GTM fires knows the choice.
 */
const analyticsState = () => {
  const c = readConsent();
  return c?.analytics ? (c.marketing ? "all" : "analytics") : "none";
};

export default function GoogleTagManager({ id }) {
  const state = useSyncExternalStore(subscribeToConsent, analyticsState, () => "none");
  if (!id || state === "none") return null;
  const consent = JSON.stringify(googleConsentState(state === "all"));
  return (
    <Script id="gtm" strategy="afterInteractive">
      {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',${consent});(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(id)});`}
    </Script>
  );
}
