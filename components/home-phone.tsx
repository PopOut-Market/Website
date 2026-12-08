"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { localeSegment } from "@/lib/site-locale-routing";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useSiteShell } from "./site-chrome-context";
import { HomeTrustChip } from "./home-trust-chip";

const screens = ["market", "housing"] as const;
type Screen = (typeof screens)[number];

export function HomePhone() {
  const { t, locale } = useSiteShell();
  const h = t.home;
  const screenLocale = locale === "ko" || locale.startsWith("zh") ? localeSegment(locale) : "en";
  const [screen, setScreen] = useState<Screen>("market");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || hovered || focused) return;
    const timer = window.setInterval(
      () => setScreen((value) => (value === "market" ? "housing" : "market")),
      4000,
    );
    return () => window.clearInterval(timer);
  }, [reduced, hovered, focused]);

  function onKey(event: KeyboardEvent, index: number) {
    let next;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowLeft":
        next = 1 - index;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setScreen(screens[next]);
    tabs.current[next]?.focus();
  }

  return (
    <div
      className="visual"
      onPointerEnter={(e) => setHovered(e.pointerType !== "touch")}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div className="phone-switch" role="tablist" aria-label={h.secondhand + " / " + h.roomNav}>
        {screens.map((mode, i) => (
          <button
            key={mode}
            type="button"
            role="tab"
            id={`phone-tab-${mode}`}
            aria-controls={`phone-panel-${mode}`}
            aria-selected={screen === mode}
            tabIndex={screen === mode ? 0 : -1}
            ref={(node) => {
              tabs.current[i] = node;
            }}
            onClick={() => setScreen(mode)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {mode === "market" ? (
                <>
                  <path d="M3 3h8l10 10-8 8L3 11Z" />
                  <circle cx="7.6" cy="7.6" r="1" />
                </>
              ) : (
                <path d="m2 11 10-8 10 8M5 9v12h5v-7h4v7h5V9" />
              )}
            </svg>
            {mode === "market" ? h.secondhand : h.roomNav}
          </button>
        ))}
      </div>
      {screens.map((mode) => {
        const share = mode === "housing";
        return (
          <div
            key={mode}
            role="tabpanel"
            id={`phone-panel-${mode}`}
            aria-labelledby={`phone-tab-${mode}`}
            hidden={screen !== mode}
            tabIndex={0}
            className="phone-panel"
          >
            {screen === mode && (
              <div className="stage">
                <div className="phone">
                  <div className={share ? "sc housing-screen" : "sc"}>
                    <Image
                      src={`/images/home-phone/${screenLocale}-${mode}.webp`}
                      alt=""
                      width={568}
                      height={1162}
                      sizes="(max-width:600px) 260px, 264px"
                    />
                  </div>
                </div>
                <div className="fl publisher">
                  <span className="av" aria-hidden="true">
                    {share ? "🙂" : "😊"}
                  </span>
                  <b>{share ? "Mia" : "Jun"}</b>
                  <HomeTrustChip score={share ? 426 : 512} />
                </div>
                <div className={`fl notice ${share ? "note" : ""}`}>
                  <b>
                    {share ? "🔔" : "📍"} {share ? h.nearby : h.meetup}
                  </b>
                  <div className="cap">{share ? `$400${h.week} · Southbank` : h.meetupTime}</div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
