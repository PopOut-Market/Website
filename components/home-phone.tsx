"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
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
  const share = screen === "housing";
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || hovered || focused) return;
    const timer = window.setInterval(
      () => setScreen((value) => (value === "market" ? "housing" : "market")),
      4000,
    );
    return () => window.clearInterval(timer);
  }, [reduced, hovered, focused]);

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
      <div className="stage">
        <div className="phone">
          <div className={share ? "sc housing-screen" : "sc"}>
            <Image
              src={`/images/home-phone/${screenLocale}-${screen}.webp`}
              alt=""
              width={568}
              height={1162}
              sizes="(max-width:600px) 260px, 264px"
            />
          </div>
        </div>
        <div className="fl publisher">
          <Image
            className="av"
            src={share ? "/images/avatars/koala-circle.webp" : "/images/avatars/quokka-circle.webp"}
            alt=""
            width={40}
            height={40}
            unoptimized
          />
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
      <div className="phone-dots">
        {screens.map((mode) => (
          <button
            key={mode}
            type="button"
            aria-label={mode === "market" ? h.secondhand : h.roomNav}
            aria-pressed={screen === mode}
            onClick={() => setScreen(mode)}
          />
        ))}
      </div>
    </div>
  );
}
