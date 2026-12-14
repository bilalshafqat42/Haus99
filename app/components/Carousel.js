"use client";

import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");

function Arrow({ direction }) {
  return (
    <svg width="38" height="12" viewBox="0 0 38 12" fill="none" aria-hidden="true">
      {direction === "prev" ? (
        <path d="M37 6H1M1 6L6.5 0.75M1 6L6.5 11.25" stroke="currentColor" strokeWidth="1.2" />
      ) : (
        <path d="M1 6H37M37 6L31.5 0.75M37 6L31.5 11.25" stroke="currentColor" strokeWidth="1.2" />
      )}
    </svg>
  );
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
 * A native scroll-snap track (swipe, trackpad and keyboard all work) with
 * a counter, arrows and an optional progress bar.
 *
 * All state is read from the track's real scroll position, so the arrows
 * never get out of step with a swipe, and when every slide fits on screen
 * the arrows and progress bar are hidden.
 *
 * controls: "top" puts the counter and arrows above the track (with `head`
 * on the left when given), "bottom" puts them below with `footnote`.
 *
 * Infinite loop: once the slides do not all fit, the set is rendered three
 * times (the copies either side are hidden from screen readers and the Tab
 * key). Whenever scrolling settles in a copy, the track jumps by one set
 * width to the same slide in the middle set, which looks identical, so it
 * can be scrolled forever in both directions.
 */
export default function Carousel({
  children,
  label,
  className = "",
  controls = "bottom",
  head = null,
  footnote = null,
  progress = false,
}) {
  const trackRef = useRef(null);
  const slides = Children.toArray(children);
  const total = slides.length;
  const [state, setState] = useState({ index: 0, atStart: true, atEnd: total <= 1, scrollable: total > 1 });
  const [loop, setLoop] = useState(false);
  const loopRef = useRef(false);
  const indexRef = useRef(0);
  const draggingRef = useRef(false);

  const step = useCallback(() => {
    const track = trackRef.current;
    const first = track?.children[0];
    if (!first) return 1;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return first.getBoundingClientRect().width + gap;
  }, []);

  // The slides' total width against the room they have: do they need to scroll?
  const overflows = useCallback(() => {
    const track = trackRef.current;
    if (!track || total < 2) return false;
    const css = getComputedStyle(track);
    const room = track.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const gap = parseFloat(css.columnGap) || 0;
    return total * step() - gap > room + 4;
  }, [step, total]);

  // Entering the loop: start on the first real slide, in the middle set
  useLayoutEffect(() => {
    loopRef.current = loop;
    const track = trackRef.current;
    if (!track) return;
    track.scrollLeft = loop ? (total + indexRef.current) * step() : indexRef.current * step();
  }, [loop, step, total]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    let idle = 0;
    const measure = () => {
      const need = overflows();
      if (need !== loopRef.current) {
        setLoop(need);
        return;
      }
      if (loopRef.current) {
        const index = (((Math.round(track.scrollLeft / step()) % total) + total) % total);
        indexRef.current = index;
        setState((prev) =>
          prev.index === index && prev.scrollable && !prev.atStart && !prev.atEnd
            ? prev
            : { index, atStart: false, atEnd: false, scrollable: true },
        );
        return;
      }
      const max = track.scrollWidth - track.clientWidth;
      const scrollable = max > 4;
      const atStart = track.scrollLeft <= 4;
      const atEnd = track.scrollLeft >= max - 4;
      const index = atEnd ? total - 1 : Math.min(total - 1, Math.round(track.scrollLeft / step()));
      indexRef.current = index;
      setState((prev) =>
        prev.index === index && prev.atStart === atStart && prev.atEnd === atEnd && prev.scrollable === scrollable
          ? prev
          : { index, atStart, atEnd, scrollable },
      );
    };
    // Back to the middle set once scrolling has settled in one of the copies
    const recentre = () => {
      if (!loopRef.current || draggingRef.current) return;
      const size = step();
      const raw = Math.round(track.scrollLeft / size);
      if (raw >= total && raw < total * 2) return;
      const snap = track.style.scrollSnapType;
      track.style.scrollSnapType = "none";
      track.scrollLeft += (raw < total ? total : -total) * size;
      track.style.scrollSnapType = snap;
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
      // For browsers without scrollend: settled once the scroll events stop
      clearTimeout(idle);
      idle = setTimeout(recentre, 180);
    };
    // A new size moves every slide: keep the same one in view
    const resized = () => {
      if (loopRef.current) track.scrollLeft = (total + indexRef.current) * step();
      update();
    };
    measure();
    track.addEventListener("scroll", update, { passive: true });
    track.addEventListener("scrollend", recentre);
    const observer = new ResizeObserver(resized);
    observer.observe(track);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      track.removeEventListener("scroll", update);
      track.removeEventListener("scrollend", recentre);
      observer.disconnect();
    };
  }, [overflows, step, total]);

  /*
   * Mouse dragging. Touch and trackpads already scroll the track natively,
   * so this only handles a mouse: snapping is paused while dragging, then the
   * track settles on the nearest slide in the direction of the drag. A drag
   * longer than a few pixels cancels the click that follows it.
   */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let drag = null;
    let suppressClick = false;
    let restoreTimer = 0;
    let settle = null;

    // Snapping back on, and any pending "settle finished" listener removed.
    // A listener left behind (a drag that ended where it already was, such
    // as past the last slide, never fires scrollend) used to fire during the
    // next drag, turn snapping on mid-drag and pin the track to one slide.
    const restoreSnap = () => {
      clearTimeout(restoreTimer);
      if (settle) track.removeEventListener("scrollend", settle);
      settle = null;
      track.style.scrollSnapType = "";
    };

    const onDown = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      if (track.scrollWidth - track.clientWidth <= 4) return;
      restoreSnap();
      draggingRef.current = true;
      drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft, moved: false };
    };

    const onMove = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 5) return;
        drag.moved = true;
        track.setPointerCapture(e.pointerId);
        track.style.scrollSnapType = "none";
        track.classList.add("is-dragging");
      }
      track.scrollLeft = drag.left - dx;
    };

    const onUp = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, left } = drag;
      drag = null;
      draggingRef.current = false;
      if (!moved) return;
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
      track.classList.remove("is-dragging");
      if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);

      const size = step();
      const max = track.scrollWidth - track.clientWidth;
      const position = track.scrollLeft / size;
      const moveRight = track.scrollLeft > left;
      // Settle forward or back depending on the drag direction, unless the drag barely moved
      const delta = Math.abs(track.scrollLeft - left);
      const index = moveRight ? Math.ceil(position) : Math.floor(position);
      // A short drag goes back to where it started
      const target = delta < size * 0.15 ? left : Math.max(0, Math.min(max, index * size));
      // Already there (for example a drag past either end): nothing to animate
      if (Math.abs(target - track.scrollLeft) < 1) {
        restoreSnap();
        return;
      }
      track.scrollTo({ left: target, behavior: reducedMotion() ? "auto" : "smooth" });
      // Turn snapping back on once the settle animation has finished
      settle = restoreSnap;
      track.addEventListener("scrollend", settle, { once: true });
      restoreTimer = setTimeout(restoreSnap, 1000);
    };

    const onClick = (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    };
    // Images and links would otherwise start the browser's own drag-and-drop
    const onDragStart = (e) => e.preventDefault();

    track.addEventListener("pointerdown", onDown);
    track.addEventListener("pointermove", onMove);
    track.addEventListener("pointerup", onUp);
    track.addEventListener("pointercancel", onUp);
    track.addEventListener("click", onClick, true);
    track.addEventListener("dragstart", onDragStart);
    return () => {
      restoreSnap();
      track.removeEventListener("pointerdown", onDown);
      track.removeEventListener("pointermove", onMove);
      track.removeEventListener("pointerup", onUp);
      track.removeEventListener("pointercancel", onUp);
      track.removeEventListener("click", onClick, true);
      track.removeEventListener("dragstart", onDragStart);
    };
  }, [step]);

  const go = (dir) => {
    trackRef.current?.scrollBy({ left: dir * step(), behavior: reducedMotion() ? "auto" : "smooth" });
  };

  const { index, atStart, atEnd, scrollable } = state;

  const counter = (
    <p className="carousel-count" aria-live="polite">
      {pad(index + 1)} / {pad(total)}
    </p>
  );

  const arrows = scrollable ? (
    <div className="carousel-arrows">
      <button type="button" onClick={() => go(-1)} disabled={!loop && atStart} className={loop && index === 0 ? "is-dim" : undefined} aria-label={`Previous ${label}`}>
        <Arrow direction="prev" />
      </button>
      <button type="button" onClick={() => go(1)} disabled={!loop && atEnd} aria-label={`Next ${label}`}>
        <Arrow direction="next" />
      </button>
    </div>
  ) : null;

  return (
    <div className={`carousel carousel-${controls} ${className}`}>
      {controls === "top" && (
        <div className="carousel-bar container">
          {head ?? (scrollable ? counter : <span />)}
          <div className="carousel-controls">
            {head && scrollable && counter}
            {arrows}
          </div>
        </div>
      )}

      <ul ref={trackRef} className={`carousel-track${scrollable ? " is-draggable" : ""}`} aria-label={label} tabIndex={scrollable ? 0 : -1}>
        {(loop ? [0, 1, 2] : [1]).map((set) =>
          slides.map((slide, i) =>
            set === 1 ? (
              <li key={`${set}-${i}`} className="carousel-slide">
                {slide}
              </li>
            ) : (
              <li key={`${set}-${i}`} className="carousel-slide" aria-hidden="true" inert>
                {slide}
              </li>
            ),
          ),
        )}
      </ul>

      {progress && scrollable && (
        <div className="carousel-progress container" aria-hidden="true">
          <span style={{ width: `${((index + 1) / total) * 100}%` }} />
        </div>
      )}

      {controls === "bottom" && (
        <div className="carousel-bar container">
          {footnote ? <p className="eyebrow eyebrow-muted">{footnote}</p> : <span />}
          <div className="carousel-controls">
            {scrollable && counter}
            {arrows}
          </div>
        </div>
      )}
      {controls === "top" && footnote && <p className="carousel-footnote container">{footnote}</p>}
    </div>
  );
}
