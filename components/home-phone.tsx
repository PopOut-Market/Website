"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useSiteShell } from "./site-chrome-context";
import { HomeTrustChip } from "./home-trust-chip";

export const demoRooms = [
  { price: 285, suburb: "Brunswick", icon: "🛏️", background: "#DDCBB1" },
  { price: 320, suburb: "Carlton", icon: "🪟", background: "#D6E7EB" },
  { price: 560, suburb: "Footscray", icon: "🏠", background: "#E3DCD1" },
];
const items = [
  { icon: "🪑", price: "$40", distance: "400m", background: "#E8E8E8" },
  { icon: "📺", price: "$190", distance: "1.2km", background: "#EEEEEE" },
  { icon: "🌿", price: null, distance: "800m", background: "#EBEFE5" },
  { icon: "🚲", price: "$120", distance: "1.4km", background: "#E3DCD1" },
];
export function HomePhone() {
  const { t, locale } = useSiteShell();
  const h = t.home;
  const shareLabel = locale === "en" ? "Share" : h.roomNav;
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
          <div className="sc">
            <div className="ah">
              <div className="sub">
                <span>Brunswick ⌄</span>🔔
              </div>
              <div className="tabs">
                <span className={!share ? "on" : ""}>{h.secondhand}</span>
                <span className={share ? "on" : ""}>
                  {locale === "en" && !share ? "Housing" : shareLabel}
                  {share && " ⌄"}
                </span>
                <span>{h.phoneCommunity}</span>
              </div>
            </div>
            <div className="feed">
              {share ? (
                demoRooms.slice(0, 2).map((room, i) => (
                  <div className="roomDemo" key={room.suburb}>
                    <div className="m" style={{ background: room.background }}>
                      {room.icon}
                      <span className="bd">{h.privateRoom}</span>
                    </div>
                    <div className="details">
                      <b>${room.price}</b> <small>{locale === "en" ? "/ week" : h.week}</small>
                      <div className="meta">
                        {room.suburb} · {h.roomDates[i]}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="grid2">
                  {items.map((item, i) => (
                    <div key={item.icon} className="itemDemo">
                      <div className="m" style={{ background: item.background }}>
                        {item.icon}
                        {i === 0 && <span className="bd">{h.justListed}</span>}
                      </div>
                      <div className="details">
                        <div>{h.items[i]}</div>
                        <div className="pr">
                          {item.price ?? h.free}
                          <small>{item.distance}</small>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
          <div className="cap">{share ? `$285${h.week} · Brunswick` : h.meetupTime}</div>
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
