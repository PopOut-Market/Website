"use client";

import { useSiteShell } from "@/components/site-chrome-context";
import type { SiteCopy } from "@/lib/site-i18n";
import Link from "next/link";
import { useMemo } from "react";

type ComparisonHubCopy = {
  title: string;
  intro: string;
  purposeTitle: string;
  purposeBody: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  cardsTitle: string;
  cardsHint: string;
  cards: { title: string; body: string; href: string; cta: string }[];
};

function getCopy(t: SiteCopy): ComparisonHubCopy {
  return {
    title: t.comparisonHubTitle,
    intro: t.comparisonHubIntro,
    purposeTitle: t.comparisonHubPurposeTitle,
    purposeBody: t.comparisonHubPurposeBody,
    disclaimerTitle: t.comparisonHubDisclaimerTitle,
    disclaimerBody: t.comparisonHubDisclaimerBody,
    cardsTitle: t.comparisonHubCardsTitle,
    cardsHint: t.comparisonHubCardsHint,
    cards: [
      {
        title: "PopOut vs Facebook Marketplace",
        body: t.comparisonHubCardFbBody,
        href: "/comparison/facebook-marketplace",
        cta: t.comparisonHubCardFbCta,
      },
      {
        title: "PopOut vs Gumtree",
        body: t.comparisonHubCardGumtreeBody,
        href: "/comparison/gumtree",
        cta: t.comparisonHubCardGumtreeCta,
      },
    ],
  };
}

export function ComparisonHubContent() {
  const { t, localizePath } = useSiteShell();
  const copy = getCopy(t);
  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: copy.title,
      description: copy.intro,
      hasPart: copy.cards.map((card) => ({
        "@type": "WebPage",
        name: card.title,
        url: localizePath(card.href),
      })),
    }),
    [copy.cards, copy.intro, copy.title, localizePath],
  );

  return (
    <section className="flex flex-1 flex-col py-8 sm:py-12">
      <div className="site-container site-prose">
        {/* h2, not h1. `/comparison` already renders its own <h1> in
            app/(site)/[locale]/comparison/page.tsx before mounting this
            component; two <h1>s were being served on every locale of that page. */}
        <h2 className="site-h2 text-balance text-gray-900">
          {copy.title}
        </h2>
        <p className="site-lead mt-4  text-gray-700">{copy.intro}</p>

        <div className="site-panel mt-6 border border-black/5 bg-white shadow-soft">
          <h2 className="site-title uppercase tracking-wide text-gray-600">
            {copy.purposeTitle}
          </h2>
          <p className="site-body mt-2 text-gray-700">{copy.purposeBody}</p>
        </div>

        <div className="site-panel mt-4 border border-amber-200 bg-amber-50 shadow-sm">
          <h2 className="site-title uppercase tracking-wide text-amber-700">
            {copy.disclaimerTitle}
          </h2>
          <p className="site-body mt-2 text-amber-900">{copy.disclaimerBody}</p>
        </div>

        <div className="mt-8">
          <div className="mb-4">
            <h2 className="site-h2 text-gray-900">{copy.cardsTitle}</h2>
            <p className="site-meta mt-1 text-gray-600">{copy.cardsHint}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {copy.cards.map((card) => (
              <Link
                key={card.href}
                href={localizePath(card.href)}
                className="group rounded-2xl border border-black/5 bg-white p-4 shadow-soft transition hover:-translate-y-0.5 hover:border-brand-200"
              >
                <p className="site-body font-semibold text-gray-900">{card.title}</p>
                <p className="site-body mt-2 text-gray-600">{card.body}</p>
                <span className="site-meta mt-3 inline-flex items-center rounded-xl border border-black/5 bg-white px-4 py-2 font-semibold text-gray-900 shadow-sm transition group-hover:border-brand-500">
                  {card.cta}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  );
}
