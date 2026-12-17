"use client";

import HausLogo from "./HausLogo";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// Matches the breakpoint in globals.css where the links fold into the menu
const MENU_QUERY = "(max-width: 1023px)";

/*
 * GSAP drives the phone menu only: loaded after the page, below 1024px, so
 * the desktop page and first paint never pay for it.
 */
let gsapPromise;
const loadGsap = () => (gsapPromise ??= import("gsap").then((m) => m.gsap ?? m.default));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
 * Transparent over the hero, then a solid bar once the page scrolls.
 * Below 1024px the links fold into a menu button: the menu slides in from
 * the left and, on close or on choosing a link, slides out to the right
 * before the page moves to the section.
 * On other pages (the privacy policy) pass base="/" so the links lead back
 * to the main page, and solid so the bar is readable over a light page.
 */
export default function Header({ nav, base = "", solid = false }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const toggleRef = useRef(null);
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const closingRef = useRef(false);
  const pendingHref = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Fetch GSAP once the page has loaded, on menu-sized screens only
  useEffect(() => {
    if (!window.matchMedia(MENU_QUERY).matches) return undefined;
    const warm = () => loadGsap().catch(() => {});
    if (document.readyState === "complete") {
      const id = setTimeout(warm, 1500);
      return () => clearTimeout(id);
    }
    window.addEventListener("load", warm, { once: true });
    return () => window.removeEventListener("load", warm);
  }, []);

  // The section in view is the selected menu item (main page only)
  useEffect(() => {
    if (base) return undefined;
    const targets = nav
      .map((item) => (item.href.startsWith("#") ? document.querySelector(item.href) : null))
      .filter(Boolean);
    if (targets.length === 0) return undefined;
    const seen = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        const current = targets.find((t) => seen.get(t.id));
        setActive(current ? `#${current.id}` : "");
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [nav, base]);

  // Slide in from the left when the menu opens
  useLayoutEffect(() => {
    const el = navRef.current;
    if (!open || !el || !window.matchMedia(MENU_QUERY).matches || reducedMotion()) return;
    el.style.transform = "translateX(-100%)";
    let cancelled = false;
    loadGsap()
      .then((gsap) => {
        if (cancelled) return;
        gsap.fromTo(el, { xPercent: -100 }, { xPercent: 0, duration: 0.6, ease: "power3.out", clearProps: "transform" });
        gsap.fromTo(
          el.querySelectorAll("a"),
          { x: -24, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.06, delay: 0.2, clearProps: "transform,opacity" },
        );
      })
      .catch(() => {
        el.style.transform = "";
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  /*
   * Close: slide out to the right, then close; with a link chosen, the page
   * moves to it once the menu (and its scroll lock) has gone.
   */
  const closeMenu = useCallback((href = null) => {
    pendingHref.current = href;
    const el = navRef.current;
    if (!el || closingRef.current) return;
    if (!window.matchMedia(MENU_QUERY).matches || reducedMotion()) {
      setOpen(false);
      return;
    }
    closingRef.current = true;
    loadGsap()
      .then((gsap) => {
        gsap.killTweensOf([el, ...el.querySelectorAll("a")]);
        gsap.to(el, {
          xPercent: 100,
          duration: 0.5,
          ease: "power3.in",
          onComplete: () => {
            closingRef.current = false;
            setOpen(false);
            requestAnimationFrame(() => gsap.set(el, { clearProps: "transform" }));
          },
        });
      })
      .catch(() => {
        closingRef.current = false;
        setOpen(false);
      });
  }, []);

  // After the menu has closed, go to the chosen link
  useEffect(() => {
    if (open || !pendingHref.current) return;
    const href = pendingHref.current;
    pendingHref.current = null;
    if (href.startsWith("#")) {
      document.querySelector(href)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
      history.replaceState(null, "", href);
    } else {
      window.location.assign(href);
    }
  }, [open]);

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
        closeMenu();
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
    // Hides the chat and back-to-top buttons, which sit above the menu
    document.documentElement.setAttribute("data-menu-open", "");
    behind.forEach((el) => (el.inert = true));
    // Move keyboard focus into the menu, which comes before this button in
    // the page, so Tab walks the links rather than leaving the page.
    const frame = requestAnimationFrame(() => document.querySelector("#site-nav a")?.focus({ preventScroll: true }));
    return () => {
      document.removeEventListener("keydown", onKey);
      media.removeEventListener("change", onMedia);
      document.body.style.overflow = "";
      document.documentElement.removeAttribute("data-menu-open");
      behind.forEach((el) => (el.inert = false));
      cancelAnimationFrame(frame);
    };
  }, [open, closeMenu]);

  // A link in the open menu: slide the menu away first, then go
  const onLink = (href) => (e) => {
    if (!open) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    closeMenu(href);
  };

  const hrefFor = (href) => (base && href.startsWith("#") ? `${base}${href}` : href);

  return (
    <header ref={headerRef} className={`header${scrolled || solid ? " is-solid" : ""}${open ? " is-open" : ""}`}>
      <div className="header-inner">
        <a href={base ? "/" : "#main"} className="wordmark" aria-label={base ? "HAUS 99, main page" : "HAUS 99, back to top"} onClick={onLink(base ? "/" : "#main")}>
          <HausLogo />
        </a>

        <nav ref={navRef} className="header-nav" id="site-nav" aria-label="Main">
          {nav.map((item, i) => (
            <a
              key={`${i}-${item.href}`}
              href={hrefFor(item.href)}
              aria-current={active && active === item.href ? "true" : undefined}
              onClick={onLink(hrefFor(item.href))}
            >
              {item.label}
            </a>
          ))}
          <a href={`${base}#register`} className="btn btn-outline btn-sm" onClick={onLink(`${base}#register`)}>
            Register interest
          </a>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => (open ? closeMenu() : setOpen(true))}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
