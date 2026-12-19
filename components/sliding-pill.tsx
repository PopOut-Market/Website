"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";

/** The grid column positions the server-rendered pill before its first measurement. */
export function SlidingPill({
  index,
  locale,
  animate = true,
  revealActive = false,
}: {
  index: number;
  locale: string;
  animate?: boolean;
  revealActive?: boolean;
}) {
  const indicator = useRef<HTMLSpanElement>(null);
  const previousIndex = useRef(-1);

  useLayoutEffect(() => {
    const pill = indicator.current;
    const track = pill?.parentElement;
    const previous = previousIndex.current;
    previousIndex.current = index;
    if (!pill || !track) return;
    const items = Array.from(track.querySelectorAll<HTMLElement>("[data-pill-item]"));
    const target = items[index];
    if (!target) {
      pill.removeAttribute("data-measured");
      return;
    }

    const viewport = revealActive ? track.parentElement : null;
    let lastX: number, lastWidth: number, lastViewportWidth: number | undefined;
    const position = (slide: boolean) => {
      const bounds = target.getBoundingClientRect();
      const x = bounds.left - track.getBoundingClientRect().left;
      if (x === lastX && bounds.width === lastWidth && viewport?.clientWidth === lastViewportWidth)
        return;
      lastX = x;
      lastWidth = bounds.width;
      lastViewportWidth = viewport?.clientWidth;
      pill.toggleAttribute("data-slide", slide);
      pill.style.setProperty("--pill-x", `${x}px`);
      pill.style.width = `${bounds.width}px`;
      pill.setAttribute("data-measured", "");

      if (!viewport || viewport.scrollWidth <= viewport.clientWidth) return;
      const row = viewport.getBoundingClientRect();
      const gutter = parseFloat(getComputedStyle(viewport).paddingInlineStart);
      const delta =
        bounds.left < row.left + gutter
          ? bounds.left - row.left - gutter
          : Math.max(0, bounds.right - row.right + gutter);
      if (delta) {
        const smooth =
          slide && window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
        viewport.scrollBy({ left: delta, behavior: smooth ? "smooth" : "instant" });
      }
    };

    position(animate && previous >= 0 && previous !== index);
    // A preceding label can move the selected one when a font loads or the locale changes.
    const observer = new ResizeObserver(() => position(false));
    items.forEach((item) => observer.observe(item));
    observer.observe(track);
    if (viewport) observer.observe(viewport);
    return () => observer.disconnect();
  }, [index, locale, animate, revealActive]);

  return (
    <span
      ref={indicator}
      aria-hidden="true"
      hidden={index < 0}
      className="sliding-pill"
      style={{ "--pill-column": index + 1 } as CSSProperties}
    />
  );
}
