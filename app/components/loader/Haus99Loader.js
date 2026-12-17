"use client";

import { useEffect, useState } from "react";
import { HAUS_LOGO_PATHS } from "../hausLogoPaths";
import { LOADER_MAX_MS, LOADER_SEEN_KEY } from "./keys.mjs";
import "./loader.css";

const CYCLE_MS = 3200; // one full animation cycle: the minimum on screen
const REDUCED_MS = 800; // reduced motion: the still logo, briefly
const FADE_MS = 450; // removed once the 400ms fade has finished

const [RIGHT_NINE, LEFT_NINE, S, U, A, H] = HAUS_LOGO_PATHS;
const LETTERS = [H, A, U, S]; // rise in this order

/*
 * The "Rise" preloader: H, A, U, S rise from behind a line, the two 9s
 * settle in after them, and the line draws out from the centre. It loops
 * until the page has loaded (at least one full cycle, at most 5s), then
 * fades out.
 *
 * Rendered on the server so it covers the page from the first paint. Once
 * per session: the inline script in the layout hides it before paint for a
 * session that has seen it, and this component then removes it.
 */
export default function Haus99Loader() {
  const [state, setState] = useState("show"); // show | done | gone

  useEffect(() => {
    const root = document.documentElement;
    let seen = root.hasAttribute("data-loader-seen");
    if (!seen) {
      try {
        seen = Boolean(sessionStorage.getItem(LOADER_SEEN_KEY));
        if (!seen) sessionStorage.setItem(LOADER_SEEN_KEY, "1");
      } catch {
        seen = true; // storage blocked: never risk showing it on every page
      }
    }
    // Already past 5s (slow connection): the inline script has hidden it
    if (!seen && root.classList.contains("h99-loader-expired")) seen = true;
    if (seen) {
      root.classList.remove("h99-loading");
      const t = setTimeout(() => setState("gone"), 0);
      return () => clearTimeout(t);
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minimum = reduce ? REDUCED_MS : CYCLE_MS;
    const timers = [];
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setState("done");
      root.classList.remove("h99-loading");
      timers.push(setTimeout(() => setState("gone"), FADE_MS));
    };
    // Once the page has loaded: at the end of the current animation cycle
    // (at least one full cycle), so the logo never stops halfway. Times are
    // from the start of the page load, when the animation began.
    const onLoad = () => {
      const now = performance.now();
      const end = reduce ? minimum : Math.max(minimum, Math.ceil(now / CYCLE_MS) * CYCLE_MS);
      timers.push(setTimeout(finish, Math.max(0, end - now)));
    };

    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    // The 5s maximum counts from the first paint (the inline script started
    // it then), so only what is left of it is waited for here.
    timers.push(setTimeout(finish, Math.max(0, LOADER_MAX_MS - performance.now())));

    return () => {
      window.removeEventListener("load", onLoad);
      timers.forEach(clearTimeout);
      root.classList.remove("h99-loading");
    };
  }, []);

  if (state === "gone") return null;

  return (
    <div className={`h99-loader${state === "done" ? " is-done" : ""}`} role="status" aria-live="polite">
      <span className="sr-only">Loading HAUS 99</span>
      <svg className="h99-loader-logo" viewBox="0 -6 300 96" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="h99-loader-clip">
            <rect x="-4" y="-2" width="215" height="56" />
          </clipPath>
        </defs>
        <g clipPath="url(#h99-loader-clip)">
          {LETTERS.map((d, i) => (
            <path key={i} d={d} className="h99-loader-letter" style={{ "--i": i }} />
          ))}
        </g>
        <path d={LEFT_NINE} className="h99-loader-nine" style={{ "--i": 0 }} />
        <path d={RIGHT_NINE} className="h99-loader-nine" style={{ "--i": 1 }} />
        <rect x="0" y="85.5" width="300" height="1" className="h99-loader-line" />
      </svg>
    </div>
  );
}
