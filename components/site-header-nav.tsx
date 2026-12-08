"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { useSiteShell } from "@/components/site-chrome-context";
import { categoryByPath } from "@/lib/market-categories";

export function SiteHeaderNav({ path }: { path: string }) {
  const { t, localizePath } = useSiteShell();
  const section = path.split("/")[1];
  const active = categoryByPath(path) ? "market" : section;
  const navRef = useRef<HTMLElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const link = activeRef.current;
    if (!nav || !link) return;

    const revealActiveLink = () => {
      if (nav.scrollWidth <= nav.clientWidth) return;
      const row = nav.getBoundingClientRect();
      const pill = link.getBoundingClientRect();
      const gutter = parseFloat(getComputedStyle(nav).paddingInlineStart);
      if (pill.left < row.left + gutter) nav.scrollLeft += pill.left - row.left - gutter;
      else if (pill.right > row.right - gutter) nav.scrollLeft += pill.right - row.right + gutter;
    };

    revealActiveLink();
    const observer = new ResizeObserver(revealActiveLink);
    observer.observe(nav);
    observer.observe(link);
    return () => observer.disconnect();
  }, [active]);

  const links = [
    { id: "market", label: t.home.secondhand, href: localizePath("/market") },
    { id: "housing", label: t.home.roomNav, href: localizePath("/housing") },
    { id: "why-popout", label: t.whyNav, href: localizePath("/why-popout") },
    { id: "faq", label: t.faqNav, href: localizePath("/faq") },
  ];
  return (
    <nav ref={navRef} className="pop-site-nav" aria-label="PopOut">
      {links.map(({ id, label, href }) => (
        <Link
          key={id}
          href={href}
          ref={active === id ? activeRef : undefined}
          aria-current={active === id ? "page" : undefined}
        >
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
