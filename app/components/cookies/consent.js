"use client";

import { STORAGE_KEY, VERSION } from "./keys.mjs";

/*
 * Cookie consent, as on the Meriden Gate site. UAE PDPL treats consent as
 * given, not assumed: nothing optional runs until the visitor turns it on,
 * rejecting is one click like accepting, and the choice can be changed at
 * any time from "Manage cookies" in the footer.
 *
 * Kept in localStorage (never sent to the server). Google Tag Manager loads
 * only with analytics consent (GoogleTagManager.js).
 */
export const CONSENT_EVENT = "haus99:cookie-consent";
export const CONSENT_OPEN_EVENT = "haus99:cookie-consent-open";
export const OPTIONAL_CATEGORIES = ["analytics", "marketing"];
const DENY_ALL = { analytics: false, marketing: false };

// The choice made on this page, for when storage is blocked (private modes)
let memoryRecord = null;
let memoryOnly = false;
const isBrowser = () => typeof window !== "undefined";

export function readConsent() {
  if (!isBrowser()) return null;
  if (memoryOnly) return memoryRecord;
  let raw;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return memoryRecord;
  }
  if (!raw) return memoryRecord;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== VERSION) return null;
    return {
      version: VERSION,
      decidedAt: parsed.decidedAt ?? null,
      ...DENY_ALL,
      ...Object.fromEntries(OPTIONAL_CATEGORIES.map((name) => [name, parsed[name] === true])),
    };
  } catch {
    return null;
  }
}

export function writeConsent(choices) {
  const record = {
    version: VERSION,
    decidedAt: new Date().toISOString(),
    ...DENY_ALL,
    ...Object.fromEntries(OPTIONAL_CATEGORIES.map((name) => [name, choices?.[name] === true])),
  };
  if (!isBrowser()) return record;
  const before = readConsent();
  memoryRecord = record;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    memoryOnly = true;
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: record }));
  // Withdrawn after Tag Manager has loaded: unloading a script is not
  // possible, so tell Google's tags "denied" and reload without them.
  if (before?.analytics && !record.analytics) {
    gtag("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.location.reload();
  } else if (before?.analytics && record.analytics && before.marketing !== record.marketing) {
    gtag("consent", "update", googleConsentState(record.marketing));
  }
  return record;
}

export const hasConsent = (category) => category === "necessary" || readConsent()?.[category] === true;
export const hasDecided = () => readConsent() !== null;

// For useSyncExternalStore; "storage" closes the banner in other tabs too
export function subscribeToConsent(onChange) {
  if (!isBrowser()) return () => {};
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function openConsentManager() {
  if (isBrowser()) window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT));
}

// Google Consent Mode v2: measurement follows analytics, the three ad
// signals follow marketing.
export function googleConsentState(marketing) {
  const ads = marketing === true ? "granted" : "denied";
  return { analytics_storage: "granted", ad_storage: ads, ad_user_data: ads, ad_personalization: ads };
}

function gtag() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(arguments); // Google's tags only read an `arguments` object
}
