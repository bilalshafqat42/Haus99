"use client";

import { useEffect } from "react";

// Back to the main page after a while, replacing this entry so Back does not
// return here (as on the Movenpick and Oceara sites).
export default function AutoRedirect({ href = "/", delay = 15000 }) {
  useEffect(() => {
    const timer = setTimeout(() => window.location.replace(href), delay);
    return () => clearTimeout(timer);
  }, [href, delay]);
  return null;
}
