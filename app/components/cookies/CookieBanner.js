"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DECIDED_ATTRIBUTE } from "./keys.mjs";
import { CONSENT_OPEN_EVENT, hasDecided, readConsent, subscribeToConsent, writeConsent } from "./consent";

const CATEGORIES = [
  { id: "necessary", title: "Necessary", text: "Keep the site working, for example remembering this choice. Always on." },
  { id: "analytics", title: "Analytics", text: "Help us understand how visitors use the site, so we can improve it." },
  { id: "marketing", title: "Marketing", text: "Measure our advertising and show you more relevant adverts." },
];

/*
 * Shown until the visitor accepts, rejects or saves a choice, and opened
 * again from "Manage cookies" in the footer. Rendered for everyone on the
 * server; a visitor who has answered never sees it, because the inline
 * script in the layout marks <html> first and CSS hides it under that mark.
 */
export default function CookieBanner() {
  const decided = useSyncExternalStore(subscribeToConsent, hasDecided, () => false);
  const [managing, setManaging] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [choices, setChoices] = useState({ analytics: false, marketing: false });
  const panelRef = useRef(null);

  useEffect(() => {
    const open = () => {
      const current = readConsent();
      setChoices({ analytics: current?.analytics === true, marketing: current?.marketing === true });
      setShowChoices(true);
      setManaging(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  const visible = !decided || managing;

  // The chat and back-to-top buttons move up while the banner shows
  useEffect(() => {
    const root = document.documentElement;
    if (visible) root.setAttribute("data-cookie-banner-open", "");
    else root.removeAttribute("data-cookie-banner-open");
    return () => root.removeAttribute("data-cookie-banner-open");
  }, [visible]);

  useEffect(() => {
    if (managing) panelRef.current?.focus();
  }, [managing]);

  if (!visible) return null;

  const save = (next) => {
    writeConsent(next);
    document.documentElement.setAttribute(DECIDED_ATTRIBUTE, "");
    setManaging(false);
    setShowChoices(false);
  };

  return (
    <section
      ref={panelRef}
      className={`cookie-banner${managing ? " is-managing" : ""}`}
      data-cookie-banner=""
      tabIndex={-1}
      aria-labelledby="cookie-banner-title"
    >
      <p className="eyebrow">Cookies</p>
      <h2 id="cookie-banner-title" className="cookie-title">
        Your privacy
      </h2>
      {/* Short paragraphs: one long block would be the largest thing on a phone's
          first screen and count as the page's main content for page speed */}
      <p className="cookie-text">We use necessary cookies to make this site work.</p>
      <p className="cookie-text">With your permission, we would also like to use analytics and marketing cookies.</p>
      <p className="cookie-text">
        Change your choice at any time from Manage cookies in the footer. <a href="/cookies">Cookie policy</a>
      </p>

      {showChoices && (
        <ul className="cookie-choices">
          {CATEGORIES.map((category) => {
            const locked = category.id === "necessary";
            const on = locked || choices[category.id];
            return (
              <li key={category.id}>
                <div>
                  <p id={`cookie-${category.id}`} className="cookie-choice-title">
                    {category.title}
                  </p>
                  <p className="cookie-choice-text">{category.text}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-labelledby={`cookie-${category.id}`}
                  disabled={locked}
                  className="cookie-switch"
                  onClick={() => setChoices((prev) => ({ ...prev, [category.id]: !prev[category.id] }))}
                >
                  <span aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* Reject is as easy as Accept: same size, side by side */}
      <div className="cookie-actions">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => save({ analytics: false, marketing: false })}>
          Reject all
        </button>
        <button type="button" className="btn btn-light btn-sm" onClick={() => save({ analytics: true, marketing: true })}>
          Accept all
        </button>
      </div>
      {showChoices ? (
        <button type="button" className="btn btn-outline btn-sm cookie-save" onClick={() => save(choices)}>
          Save my choices
        </button>
      ) : (
        <button type="button" className="cookie-more" onClick={() => setShowChoices(true)}>
          Choose cookies
        </button>
      )}
    </section>
  );
}
