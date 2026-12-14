"use client";

import { useEffect, useState } from "react";

import useClearOfSend from "./chat/useClearOfSend";
import "./back-to-top.css";

/*
 * Back to top, beside the chat launcher in the bottom-right corner (as on
 * the Oceara and Movenpick sites). It appears once the visitor is past the
 * first screen and a half, and moves focus to the top of the page with it.
 */
const SHOW_AFTER = 600;

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const clear = useClearOfSend();

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      setVisible(window.scrollY > SHOW_AFTER);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    // Keyboard users start again from the top too (the skip link is first)
    document.body.setAttribute("tabindex", "-1");
    document.body.focus({ preventScroll: true });
    document.body.removeAttribute("tabindex");
  };

  const shown = visible && !clear;

  return (
    <button
      type="button"
      className="h99-top-button"
      data-visible={shown}
      onClick={toTop}
      aria-label="Back to top"
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M5 15l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
      </svg>
      <span className="h99-top-label" aria-hidden="true">
        Back to top
      </span>
    </button>
  );
}
