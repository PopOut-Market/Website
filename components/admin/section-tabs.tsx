"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SectionTabs({
  title,
  base,
  tabs,
  children,
}: {
  title: string;
  base: string;
  tabs: Record<string, string>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
      <nav aria-label={title} className="flex flex-wrap gap-2">
        {Object.entries(tabs).map(([slug, label]) => {
          const href = base + "/" + slug;
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={slug}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${active ? "border-slate-900 bg-pop-selected text-white" : "border-slate-200 bg-white text-slate-700"}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
}
