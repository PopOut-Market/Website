"use client";

import { BackNavLink } from "@/components/back-nav-link";
import { useSiteShell } from "@/components/site-chrome-context";
import Link from "next/link";
import { useMemo } from "react";
import { dateModifiedFor } from "@/lib/content-dates";
import { UpdatedOn } from "@/components/updated-on";
import { SiteFacts } from "@/components/site-facts";

type Section = { title: string; body: string };
type Feature = { title: string; popout: string; other: string };
type Copy = {
  h1: string;
  lead: string;
  disclaimer: string;
  sections: Section[];
  tableTitle: string;
  tableNote: string;
  features: Feature[];
  finalTitle: string;
  finalBody: string;
  backLabel: string;
};

export function ComparisonGumtreeContent() {
  const { locale, localizePath, t } = useSiteShell();
  const copy: Copy = {
    h1: t.comparisonGumtreeH1,
    lead: t.comparisonGumtreeLead,
    disclaimer: t.comparisonGumtreeDisclaimer,
    sections: [
      { title: t.comparisonGumtreeSection1Title, body: t.comparisonGumtreeSection1Body },
      { title: t.comparisonGumtreeSection2Title, body: t.comparisonGumtreeSection2Body },
      { title: t.comparisonGumtreeSection3Title, body: t.comparisonGumtreeSection3Body },
      { title: t.comparisonGumtreeSection4Title, body: t.comparisonGumtreeSection4Body },
    ],
    tableTitle: t.comparisonGumtreeTableTitle,
    tableNote: t.comparisonGumtreeTableNote,
    features: [
      {
        title: t.comparisonGumtreeFeature1Title,
        popout: t.comparisonGumtreeFeature1Popout,
        other: t.comparisonGumtreeFeature1Other,
      },
      {
        title: t.comparisonGumtreeFeature2Title,
        popout: t.comparisonGumtreeFeature2Popout,
        other: t.comparisonGumtreeFeature2Other,
      },
      {
        title: t.comparisonGumtreeFeature3Title,
        popout: t.comparisonGumtreeFeature3Popout,
        other: t.comparisonGumtreeFeature3Other,
      },
      {
        title: t.comparisonGumtreeFeature4Title,
        popout: t.comparisonGumtreeFeature4Popout,
        other: t.comparisonGumtreeFeature4Other,
      },
    ],
    finalTitle: t.comparisonGumtreeFinalTitle,
    finalBody: t.comparisonGumtreeFinalBody,
    backLabel: t.comparisonBackLabel,
  };
  const visualCards = [
    { icon: "AI", title: t.comparisonGumtreeCard1Title, body: t.comparisonGumtreeCard1Body },
    { icon: "8L", title: t.comparisonGumtreeCard2Title, body: t.comparisonGumtreeCard2Body },
    { icon: "SAFE", title: t.comparisonGumtreeCard3Title, body: t.comparisonGumtreeCard3Body },
  ];

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: copy.h1,
      description: copy.lead,
      dateModified: dateModifiedFor("/comparison/gumtree"),
      isPartOf: {
        "@type": "CollectionPage",
        name: t.comparisonHubTitle,
        url: localizePath("/comparison"),
      },
    }),
    [copy.h1, copy.lead, localizePath, t.comparisonHubTitle],
  );

  return (
    <section className="flex flex-1 flex-col py-12">
      <div className="site-container site-prose">
        <BackNavLink href={localizePath("/comparison")} className="mb-6">
          {copy.backLabel}
        </BackNavLink>

        <h1 className="site-display text-balance text-gray-900">
          {copy.h1}
        </h1>
        <UpdatedOn iso={dateModifiedFor("/comparison/gumtree")} locale={locale} />
        <p className="site-lead mt-4 text-gray-700">{copy.lead}</p>
        <SiteFacts locale={locale} />

        <div className="site-panel mt-6 border border-amber-200 bg-amber-50 shadow-sm">
          <p className="site-body text-amber-900">{copy.disclaimer}</p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {visualCards.map((card) => (
            <article
              key={card.title}
              className="site-panel border border-gray-200 bg-brand-tint shadow-soft"
            >
              <div className="site-meta inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-white px-2 font-semibold text-gray-700 shadow-sm">
                {card.icon}
              </div>
              <h2 className="site-h2 mt-3 text-gray-900">{card.title}</h2>
              <p className="site-body mt-1 text-gray-600">{card.body}</p>
            </article>
          ))}
        </div>

        <div className="site-section-stack site-panel site-section-start border border-black/5 bg-white shadow-soft">
          {copy.sections.map((section) => (
            <section key={section.title}>
              <h2 className="site-h2 text-gray-900">{section.title}</h2>
              <p className="site-body mt-2 text-gray-700">{section.body}</p>
            </section>
          ))}
        </div>

        <div className="site-panel mt-6 border border-black/5 bg-white shadow-soft">
          <h2 className="site-h2 text-gray-900">{copy.tableTitle}</h2>
          <p className="site-body mt-2 text-gray-600">{copy.tableNote}</p>
          <div className="mt-4 space-y-3">
            {copy.features.map((feature) => (
              <article
                key={feature.title}
                className="site-list-card border border-black/5 bg-white shadow-card"
              >
                <h3 className="site-title text-gray-900">{feature.title}</h3>
                <p className="site-meta mt-2 text-gray-700">
                  <span className="font-semibold text-gray-900">PopOut:</span> {feature.popout}
                </p>
                <p className="site-meta mt-1 text-gray-700">
                  <span className="font-semibold text-gray-900">Gumtree:</span> {feature.other}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="site-panel mt-6 border border-gray-200 bg-brand-tint shadow-soft">
          <h2 className="site-h2 text-gray-900">{copy.finalTitle}</h2>
          <p className="site-body mt-2 text-gray-700">{copy.finalBody}</p>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </section>
  );
}
