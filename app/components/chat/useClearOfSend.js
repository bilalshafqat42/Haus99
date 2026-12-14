"use client";

import { useEffect, useState } from "react";

/*
 * True while the enquiry form's Send button is in the bottom-right corner
 * zone the floating buttons occupy (phones and small tablets only, where the
 * button runs the full width). The chat launcher and back-to-top fade out
 * then, so they never cover it.
 */
const SEND = "#register .enquiry-form .btn";
const ZONE = 96; // the floaters' height from the bottom edge, with room to spare

export default function useClearOfSend() {
  const [clear, setClear] = useState(false);

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 899px)");
    let frame = 0;
    const check = () => {
      frame = 0;
      const button = document.querySelector(SEND);
      if (!narrow.matches || !button) return setClear(false);
      const rect = button.getBoundingClientRect();
      return setClear(rect.bottom > window.innerHeight - ZONE && rect.top < window.innerHeight);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    narrow.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      narrow.removeEventListener("change", schedule);
    };
  }, []);

  return clear;
}
