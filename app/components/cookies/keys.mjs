/*
 * Where the cookie decision is kept, shared by the client store (consent.js)
 * and the inline script the layout renders. Plain module, no "use client".
 * Bump VERSION if the categories change meaning: an older answer then
 * counts as no answer and the visitor is asked again.
 */
export const STORAGE_KEY = "haus99-cookie-consent";
export const VERSION = 1;
export const DECIDED_ATTRIBUTE = "data-consent-decided";

// Runs at the top of <body>: marks <html> for a visitor who has answered, so
// the banner (rendered for everyone) is hidden by CSS before it can flash.
export const CONSENT_DECIDED_SCRIPT = `try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||"null");if(c&&c.version===${VERSION})document.documentElement.setAttribute(${JSON.stringify(DECIDED_ATTRIBUTE)},"")}catch(e){}`;
