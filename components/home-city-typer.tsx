"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/**
 * The city in the hero heading, on a typewriter: typed in, held, backspaced out,
 * and the next city typed in. The mechanics follow the homepage typewriter Eric
 * approved on 2026-10-25 (be3547d).
 *
 * Every character is its own span, shown and hidden with `visibility`, never by
 * slicing a string. The heading's text is therefore in the DOM exactly once and
 * always whole: the server renders the first city complete, and a crawler reads
 * "就在墨尔本" whatever the animation is doing. Never measure with an in-flow
 * duplicate of the word; text extractors read both copies.
 *
 * The slot is held at the width of the widest city, so on a phone, where the
 * heading is centred, the words before it stay put when the city changes.
 *
 * Under reduced motion, off screen, and in a background tab nothing runs: the
 * current city shows complete, without a caret.
 */

/** Per character typed, at the least. */
const TYPE_MS = 60;
/** A whole city never types faster than this, so a two-character 悉尼 still reads as typing. */
const WORD_MS = 360;
/** Per character deleted: quicker than typing, as a held backspace is. */
const DELETE_MS = 30;
/** How long the finished city stays up. */
const HOLD_MS = 1800;
/** Blank beat after the last character goes, before the next city starts. */
const BLANK_MS = 260;

export function HomeCityTyper({ names }: { names: readonly string[] }) {
  const reduced = useReducedMotion();
  const [onScreen, setOnScreen] = useState(false);
  const [index, setIndex] = useState(0);
  const current = names[index % names.length] ?? "";
  const chars = [...current];
  const [typed, setTyped] = useState(chars.length);
  const slot = useRef<HTMLSpanElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const running = onScreen && !reduced && names.length > 1;

  // Visible on screen and in the foreground tab.
  useEffect(() => {
    const node = slot.current;
    if (!node) return;
    let intersecting = false;
    const update = () => setOnScreen(intersecting && document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Hold the slot at the widest city. The probe lives inside the slot for the
  // length of this function only, so it is never painted and never extracted.
  useLayoutEffect(() => {
    const node = slot.current;
    if (!node) return;
    const measure = () => {
      const probe = document.createElement("span");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
      node.append(probe);
      let widest = 0;
      for (const name of names) {
        probe.textContent = name;
        widest = Math.max(widest, probe.getBoundingClientRect().width);
      }
      probe.remove();
      node.style.minWidth = `${Math.ceil(widest)}px`;
    };
    measure();
    void document.fonts?.ready.then(measure);
    // The heading is sized in vw on small screens.
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [names]);

  useEffect(() => {
    if (!running) {
      setTyped(Number.POSITIVE_INFINITY); // show whatever city is up, complete
      return;
    }
    // The loop keeps its own cursor, seeded from the city on screen. `index` is
    // deliberately not a dependency: setIndex would re-run this effect and the
    // cleanup would cut the chain mid-word.
    let cursor = index;
    const timers: number[] = [];
    const at = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    const lengthOf = (i: number) => [...(names[i] ?? "")].length;

    const cycle = () => {
      timers.length = 0; // every earlier id has fired
      const len = lengthOf(cursor);
      at(() => {
        for (let k = 1; k <= len; k++) at(() => setTyped(len - k), k * DELETE_MS);
        at(
          () => {
            cursor = (cursor + 1) % names.length;
            setIndex(cursor); // the slot's content changes while nothing is visible
            const next = lengthOf(cursor);
            const step = Math.max(TYPE_MS, WORD_MS / next);
            at(() => {
              for (let k = 1; k <= next; k++) at(() => setTyped(k), k * step);
              at(cycle, next * step);
            }, 20);
          },
          len * DELETE_MS + BLANK_MS,
        );
      }, HOLD_MS);
    };
    cycle();
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [running, names]);

  const shown = Math.min(typed, chars.length);

  // The caret sits right after the last visible character and walks back as the
  // city is deleted. A transform, measured from the character spans.
  useLayoutEffect(() => {
    if (!caret.current) return;
    const last = shown > 0 ? charRefs.current[shown - 1] : null;
    const x = last ? last.offsetLeft + last.offsetWidth : 0;
    caret.current.style.transform = `translateX(${x}px)`;
  });

  return (
    <span ref={slot} className="city-typer">
      {chars.map((char, i) => (
        <span
          key={`${index}-${i}`}
          ref={(el) => {
            charRefs.current[i] = el;
          }}
          style={{ visibility: i < typed ? "visible" : "hidden" }}
        >
          {char}
        </span>
      ))}
      {running && (
        <span
          ref={caret}
          aria-hidden="true"
          className={shown < chars.length ? "city-caret" : "city-caret animate-caret-blink"}
        />
      )}
    </span>
  );
}
