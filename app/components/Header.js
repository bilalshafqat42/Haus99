"use client";

import HausLogo from "./HausLogo";

import { useEffect, useRef, useState } from "react";

// Matches the breakpoint in globals.css where the links fold into the menu
const MENU_QUERY = "(max-width: 1023px)";

/*
 * Transparent over the hero, then a solid bar once the page scrolls.
 * Below 1024px the links fold into a menu button.
 * On other pages (the privacy policy) pass base="/" so the links lead back
 * to the main page, and solid so the bar is readable over a light page.
 */
export default function Header({ nav, base = "", solid = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const headerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /*
   * While the menu is open: lock the page scroll, keep keyboard focus inside
   * the menu (the page behind is made inert), close on Escape, and close if
   * the window grows past the menu breakpoint (for example a tablet turned
   * to landscape), which would otherwise leave the page unable to scroll.
   */
  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll("body > :not(header):not(script)");
    const toggle = toggleRef.current;
    const media = window.matchMedia(MENU_QUERY);
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle?.focus();
        return;
      }
      // Tab and Shift+Tab wrap around inside the open menu (its links, the
      // wordmark and the close button) instead of leaving for the browser bar
      if (e.key !== "Tab") return;
      const items = [...(headerRef.current?.querySelectorAll("a[href], button") ?? [])].filter(
        (el) => el.getClientRects().length > 0,
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = items.includes(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
        e.preventDefault();
        first.focus();
      }
    };
    const onMedia = () => !media.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    media.addEventListener("change", onMedia);
    document.body.style.overflow = "hidden";
    behind.forEach((el) => (el.inert = true));
    // Move keyboard focus into the menu, which comes before this button in
    // the page, so Tab walks the links rather than leaving the page.
    const frame = requestAnimationFrame(() => document.querySelector("#site-nav a")?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      media.removeEventListener("change", onMedia);
      document.body.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
      cancelAnimationFrame(frame);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header ref={headerRef} className={`header${scrolled || solid ? " is-solid" : ""}${open ? " is-open" : ""}`}>
      <div className="header-inner">
        <a href={base ? "/" : "#main"} className="wordmark" aria-label={base ? "HAUS 99, main page" : "HAUS 99, back to top"} onClick={close}>
          <HausLogo />
        </a>

        <nav className="header-nav" id="site-nav" aria-label="Main">
          {nav.map((item, i) => (
            <a key={`${i}-${item.href}`} href={base && item.href.startsWith("#") ? `${base}${item.href}` : item.href} onClick={close}>
              {item.label}
            </a>
          ))}
          <a href={`${base}#register`} className="btn btn-outline btn-sm" onClick={close}>
            Register interest
          </a>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
