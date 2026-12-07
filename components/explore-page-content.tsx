"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { BackNavLink } from "@/components/back-nav-link";
import { useSiteShell } from "@/components/site-chrome-context";
import { isGuideLocale } from "@/lib/grocery-guide-copy";
import { MARKET_CATEGORIES } from "@/lib/market-categories";
import { MELBOURNE_REGIONS } from "@/lib/melbourne-regions";
import { INNER_MAX, SHELL_X } from "@/lib/site-config";
import {
  COMPARISON_PAGES,
  EXPLORE_COPY,
  KEYWORD_PAGES,
  categoriesLabel,
  cityPages,
  comparisonHubLabel,
  graduationGuideLabel,
  regionsLabel,
  suburbHubLabel,
  suburbsLabel,
} from "@/lib/site-directory";
import { MARKET_SUBURBS } from "@/lib/site-suburbs";
import { suburbDisplayName } from "@/lib/suburb-display";
import { suburbSeoPath } from "@/lib/suburb-seo-pages";

/**
 * /explore: every landing page on the site, one link each, so the footer can stay
 * short without leaving any page stranded (lib/site-directory.ts). A page of links
 * and nothing else; it adds no claims of its own.
 */

const PILL =
  "inline-flex items-center rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium text-black/75 transition-colors hover:border-brand-500 hover:text-brand-700 sm:text-base";

type PageLink = { path: string; label: string };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight text-black sm:text-2xl">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Pills({ links }: { links: PageLink[] }) {
  const { localizePath } = useSiteShell();
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map(({ path, label }) => (
        <li key={path}>
          <Link href={localizePath(path)} className={PILL}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ExplorePageContent() {
  const { locale, localizePath, t } = useSiteShell();
  const copy = EXPLORE_COPY[locale];

  const guides: PageLink[] = [
    ...(isGuideLocale(locale)
      ? [{ path: "/melbourne-cbd-asian-grocery-guide", label: t.homeShopsCta }]
      : []),
    { path: "/melbourne-graduation-move-out-guide-2026", label: graduationGuideLabel(locale) },
  ];

  return (
    <div className={`${SHELL_X} flex min-h-0 flex-1 flex-col pb-16 pt-8 sm:pb-24 sm:pt-10`}>
      <div className={INNER_MAX}>
        <BackNavLink href={localizePath("/")}>{t.footerBackHome}</BackNavLink>

        <h1 className="mt-8 text-balance text-3xl font-bold tracking-tight text-black sm:text-4xl">
          {copy.h1}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-black/65 sm:text-lg">
          {copy.intro}
        </p>

        <Section title={copy.cities}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {cityPages(locale).map((city) => (
              <li
                key={city.id}
                className="rounded-2xl border border-black/5 bg-white p-4 shadow-card sm:p-5"
              >
                <p className="text-lg font-semibold text-black">{city.name}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={localizePath(city.market)} className={PILL}>
                    {t.home.secondhand}
                  </Link>
                  <Link href={localizePath(city.housing)} className={PILL}>
                    {t.home.roomNav}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={copy.areas}>
          <Pills links={[{ path: "/melbourne-suburbs", label: suburbHubLabel(locale) }]} />
          <h3 className="mt-6 text-base font-semibold text-black/80">{regionsLabel(locale)}</h3>
          <div className="mt-3">
            <Pills
              links={MELBOURNE_REGIONS.map((region) => ({
                path: `/melbourne-suburbs/${region.slug}`,
                label: region.names[locale],
              }))}
            />
          </div>
          <h3 className="mt-6 text-base font-semibold text-black/80">{suburbsLabel[locale]}</h3>
          <div className="mt-3">
            <Pills
              links={MARKET_SUBURBS.map((suburb) => ({
                path: suburbSeoPath(suburb),
                label: suburbDisplayName(suburb),
              }))}
            />
          </div>
        </Section>

        <Section title={categoriesLabel(locale)}>
          <Pills
            links={MARKET_CATEGORIES.map((category) => ({
              path: category.path,
              label: category.name[locale],
            }))}
          />
        </Section>

        <Section title={copy.guides}>
          <Pills links={guides} />
        </Section>

        <Section title={copy.compare}>
          <Pills
            links={[
              { path: "/comparison", label: comparisonHubLabel(locale) },
              ...COMPARISON_PAGES.map(({ path, label }) => ({ path, label })),
            ]}
          />
        </Section>

        <Section title={copy.more}>
          <Pills links={KEYWORD_PAGES.map(({ path, label }) => ({ path, label: label[locale] }))} />
        </Section>
      </div>
    </div>
  );
}
