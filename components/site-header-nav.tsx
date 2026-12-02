"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSiteShell } from "@/components/site-chrome-context";

const SECTION_IDS = ["second-hand", "room-share", "trust-meter"] as const;
type SectionId = (typeof SECTION_IDS)[number];
type NavId = SectionId | "faq";

function currentPage(path: string): NavId | null {
  const first = path.split("/")[1];
  if (first === "market") return "second-hand";
  if (first === "housing") return "room-share";
  if (first === "faq") return "faq";
  return null;
}

export function SiteHeaderNav({ path }: { path: string }) {
  const { t, localizePath } = useSiteShell();
  const [active, setActive] = useState(() => currentPage(path));
  const destination = useRef<NavId | null>(null);
  const nav = useRef<HTMLElement>(null);
  const isHome = path === "/";
  const home = isHome ? "" : localizePath("/");

  useEffect(() => {
    const header = nav.current?.closest("header");
    if (!isHome || !header) return;
    let frame = 0;

    const sync = () => {
      frame = 0;
      // Read just below the sticky bar, including when two sections are on screen.
      const line = header.getBoundingClientRect().bottom + Math.min(96, window.innerHeight * 0.12);
      // On wide screens the secondhand and room share panels sit side by side, so
      // more than one section can cross the line at once.
      const visible = SECTION_IDS.filter((id) => {
        const bounds = document.getElementById(id)?.getBoundingClientRect();
        return bounds && bounds.top <= line && bounds.bottom > line;
      });
      const target = destination.current;
      // During an anchor jump, passing another heading must not steal selection.
      if (target && !visible.includes(target as SectionId)) return;
      destination.current = null;
      setActive((current) => {
        if (target) return target;
        if (current && visible.includes(current as SectionId)) return current;
        return visible[0] ?? null;
      });
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    function followViewport() {
      destination.current = null;
      schedule();
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    schedule();
    window.addEventListener("scroll", schedule, options);
    window.addEventListener("resize", schedule, options);
    window.addEventListener("wheel", followViewport, options);
    window.addEventListener("touchmove", followViewport, options);
    window.addEventListener("keydown", followViewport, options);
    window.addEventListener("popstate", followViewport, options);
    document.addEventListener("scrollend", followViewport, options);
    return () => {
      events.abort();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isHome]);

  const links: [NavId, string][] = [
    ["second-hand", t.home.secondhand],
    ["room-share", t.home.roomNav],
    ["trust-meter", t.home.trustLabel.replace("\n", " ")],
    ["faq", "FAQ"],
  ];
  return (
    <nav ref={nav} className="pop-site-nav" aria-label="PopOut">
      {links.map(([id, label]) => {
        const inPage = isHome && id !== "faq";
        return (
          <Link
            key={id}
            href={id === "faq" ? localizePath("/faq") : `${home}#${id}`}
            scroll={!inPage}
            aria-current={active === id ? (id === "faq" ? "page" : "location") : undefined}
            onNavigate={() => {
              destination.current = id;
              setActive(id);
              if (inPage) {
                // Start the scroll immediately, even on a repeated hash. Let
                // Link own history and supersede any pending route navigation.
                const section = document.getElementById(id);
                section?.focus({ preventScroll: true });
                section?.scrollIntoView({ block: "start" });
              }
            }}
          >
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
