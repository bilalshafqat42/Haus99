"use client";

import { openConsentManager } from "./consent";

// "Manage cookies" in the footer: reopens the banner with the choices shown
export default function ManageCookies({ label = "Manage cookies" }) {
  return (
    <button type="button" className="footer-link-button" onClick={openConsentManager}>
      {label}
    </button>
  );
}
