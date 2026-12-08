"use client";

import Link from "next/link";
import { SlidingPill } from "./sliding-pill";
import { useSiteShell } from "@/components/site-chrome-context";
import { categoryByPath } from "@/lib/market-categories";

export function SiteHeaderNav({ path }: { path: string }) {
  const { t, locale, localizePath } = useSiteShell();
  const section = path.split("/")[1];
  const active = categoryByPath(path) ? "market" : section;
  const links = [
    { id: "market", label: t.home.secondhand, href: localizePath("/market") },
    { id: "housing", label: t.home.rentalsLabel, href: localizePath("/housing") },
    { id: "why-popout", label: t.whyNav, href: localizePath("/why-popout") },
    { id: "faq", label: t.faqNav, href: localizePath("/faq") },
  ];
  return (
    <nav className="pop-site-nav" aria-label="PopOut">
      <div className="pop-nav-track">
        <SlidingPill
          index={links.findIndex((link) => link.id === active)}
          locale={locale}
          revealActive
        />
        {links.map(({ id, label, href }) => (
          <Link
            key={id}
            href={href}
            data-pill-item
            aria-current={active === id ? "page" : undefined}
          >
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
