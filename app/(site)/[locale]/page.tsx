import { HomePageContent } from "@/components/home-page-content";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { localizedMetadata } from "@/lib/site-seo-copy";
import { COPY } from "@/lib/site-i18n";
import { SITE_ORIGIN } from "@/lib/seo";
import { organizationNode, webSiteNode, mobileAppNode } from "@/lib/jsonld";
import { toLocalePath } from "@/lib/site-locale-routing";
import {
  fetchActiveSuburbNames,
  fetchMelbourneHomeListings,
  formatPriceLabel,
} from "@/lib/supabase/server-feed";
import type { Metadata } from "next";
import { dateModifiedFor } from "@/lib/content-dates";

const HOME_LISTING_COUNT = 3;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return localizedMetadata("/", locale);
}

export default async function HomePage({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  const t = COPY[locale];

  // Server-rendered so the listings exist in the HTML for crawlers that never
  // run JavaScript — which is all of them except Googlebot's renderer.
  const [{ listings, rooms }, suburbNames] = await Promise.all([
    fetchMelbourneHomeListings(locale, HOME_LISTING_COUNT),
    fetchActiveSuburbNames(),
  ]);

  // Segment unspaced listing titles once on the server so hydration uses the
  // same word boundaries, regardless of the browser's ICU version.
  const segmenter =
    locale.startsWith("zh") || locale === "ja"
      ? new Intl.Segmenter(locale, { granularity: "word" })
      : null;
  const tiles = listings.map((listing) => ({
    ...listing,
    priceLabel: formatPriceLabel("en", listing.priceCents, t.homeMarketFilterGiveaway),
    titleParts: segmenter
      ? Array.from(segmenter.segment(listing.title), (part) => part.segment)
      : [listing.title],
  }));

  const canonical = `${SITE_ORIGIN}${toLocalePath("/", locale)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      webSiteNode(locale),
      organizationNode(),
      mobileAppNode(),
      {
        "@type": "WebPage",
        "@id": canonical,
        url: canonical,
        name: t.heroTitle,
        description: t.heroLead,
        inLanguage: locale,
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        dateModified: dateModifiedFor("/"),
        about: { "@id": `${SITE_ORIGIN}/#app` },
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      },
      // Only emitted when there is real inventory behind it. An empty ItemList,
      // or one built from invented demo items, is worse than none.
      ...(listings.length > 0
        ? [
            {
              "@type": "ItemList",
              name: t.homeMarketTitle.replace(/\*/g, ""),
              numberOfItems: listings.length,
              itemListElement: listings.map((l, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE_ORIGIN}${toLocalePath(`/market/p/${encodeURIComponent(l.id)}`, locale)}`,
                item: {
                  "@type": "Product",
                  name: l.title,
                  itemCondition: "https://schema.org/UsedCondition",
                  offers: {
                    "@type": "Offer",
                    price: (l.priceCents / 100).toFixed(2),
                    priceCurrency: "AUD",
                    availability: "https://schema.org/InStock",
                  },
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePageContent listings={tiles} rooms={rooms} suburbNames={suburbNames} />
    </>
  );
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";

// Prerendered at build and refreshed hourly: still a static file at the edge for
// every visitor and every crawler, just not a frozen one. `force-static` is
// required — without it Next 16 renders this route on demand, which would mean a
// live database round-trip on every crawler hit.
export const dynamic = "force-static";
export const revalidate = 300;
