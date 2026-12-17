"use client";

import { useSyncExternalStore } from "react";
import { BROCHURE_FILENAME } from "../components/brochure";

/*
 * The brochure started downloading as the form was sent; this link is the
 * fallback for a browser that blocked it. Shown only for
 * /thank-you?download=brochure.
 */
const subscribe = () => () => {};
const fromForm = () => new URLSearchParams(window.location.search).get("download") === "brochure";

export default function BrochureLink({ href }) {
  const show = useSyncExternalStore(subscribe, fromForm, () => false);
  if (!show || !href) return null;
  return (
    <p className="thanks-brochure">
      Your brochure is downloading.{" "}
      <a href={href} download={BROCHURE_FILENAME}>
        Download it again
      </a>
    </p>
  );
}
