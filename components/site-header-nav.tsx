"use client";

import Link from "next/link";
import { useSiteShell } from "@/components/site-chrome-context";
import { categoryByPath } from "@/lib/market-categories";

export function SiteHeaderNav({ path }: { path: string }) {
  const { t, localizePath } = useSiteShell();
  const section = path.split("/")[1];
  const active = categoryByPath(path) ? "market" : section;
  const home = path === "/";
  const links = [
    { id: "market", label: t.home.secondhand, href: localizePath("/market") },
    { id: "housing", label: t.home.roomNav, href: localizePath("/housing") },
    {
      id: "trust",
      label: t.home.trustLabel.replace("\n", " "),
      href: (home ? "" : localizePath("/")) + "#trust-meter",
    },
    { id: "faq", label: t.faqNav, href: localizePath("/faq") },
  ];
  return (
    <nav className="pop-site-nav" aria-label="PopOut">
      {links.map(({ id, label, href }) => (
        <Link
          key={id}
          href={href}
          aria-current={id !== "trust" && active === id ? "page" : undefined}
          scroll={!(home && id === "trust")}
          onNavigate={
            home && id === "trust"
              ? () => {
                  const section = document.getElementById("trust-meter");
                  section?.focus({ preventScroll: true });
                  section?.scrollIntoView({ block: "start" });
                }
              : undefined
          }
        >
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
