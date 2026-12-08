"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { localeSegment } from "@/lib/site-locale-routing";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useSiteShell } from "./site-chrome-context";
import { HomeTrustChip } from "./home-trust-chip";

export function HomePhone() {
  const { t, locale } = useSiteShell();
  const h = t.home;
  const shareLabel = locale === "en" ? "Share" : h.roomNav;
  const screenLocale = locale === "ko" || locale.startsWith("zh") ? localeSegment(locale) : "en";
  const [share, setShare] = useState(false);
  const [manual, setManual] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || manual) return;
    const timer = window.setInterval(() => setShare((value) => !value), 4000);
    return () => window.clearInterval(timer);
  }, [reduced, manual]);
  return (
    <div className="visual">
      <div className="stage" aria-hidden="true">
        <div className="phone">
          <div className={share ? "sc housing-screen" : "sc"}>
            <Image
              src={`/images/home-phone/${screenLocale}-${share ? "housing" : "market"}.webp`}
              alt=""
              width={568}
              height={1162}
              sizes="(max-width:600px) 260px, 264px"
            />
          </div>
        </div>
        <div className="fl publisher">
          <span className="av">{share ? "🙂" : "😊"}</span>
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
      <div className="dots">
        {[false, true].map((state, i) => (
          <button
            key={i}
            aria-label={state ? shareLabel : h.secondhand}
            aria-pressed={state === share}
            onClick={() => {
              setManual(true);
              setShare(state);
            }}
          />
        ))}
      </div>
    </div>
  );
}
