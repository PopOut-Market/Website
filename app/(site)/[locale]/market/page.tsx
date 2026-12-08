import { MarketPageContent } from "@/components/market-page-content";
import { MarketCategoryLinks } from "@/components/market-category-links";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { localizedMetadata, localizedDescription } from "@/lib/site-seo-copy";
import { browseFeedCopy } from "@/lib/browse-feed-copy";
import { suburbDisplayLabel } from "@/lib/suburb-display";
import { DEFAULT_MARKET_SUBURB } from "@/lib/site-suburbs";
import { COPY } from "@/lib/site-i18n";
import { SITE_ORIGIN } from "@/lib/seo";
import { toLocalePath } from "@/lib/site-locale-routing";
import { fetchFeedListings, formatPriceLabel } from "@/lib/supabase/server-feed";
import type { MarketProduct } from "@/lib/market-product";
import type { Metadata } from "next";
import { dateModifiedFor } from "@/lib/content-dates";

const PATH = "/market";
// Must equal `PAGE_SIZE` in components/market-feed.tsx. The server render IS
// page 1; a different number here means the grid visibly changes length the
// moment the client's own fetch lands.
const SSR_LISTING_COUNT = 25;

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return localizedMetadata(PATH, locale);
}

export default async function MarketPage({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  const t = COPY[locale];

  const listings = await fetchFeedListings({
    locale,
    limit: SSR_LISTING_COUNT,
    includeReserved: true,
  });
  // Shape the server rows the way the client feed already expects, so seeding it
  // is a straight assignment and the server and client renders agree.
  const initialItems: MarketProduct[] = listings.map((l) => ({
    id: l.id,
    title: l.title,
    priceCents: l.priceCents,
    createdAt: l.createdAt,
    status: l.status,
    priceLabel: formatPriceLabel(locale, l.priceCents, t.homePriceFree),
    distanceLabel: "",
    sellerLabel: t.marketDemoSeller,
    isNew: false,
    suburbLabel: l.suburbName,
    imageUrl: l.imageUrl,
    meetupPoint: null,
  }));

  const canonical = `${SITE_ORIGIN}${toLocalePath(PATH, locale)}`;
  const heading = browseFeedCopy[locale].marketCollectionName.replace(
    "{area}",
    suburbDisplayLabel(DEFAULT_MARKET_SUBURB),
  );
  const intro = localizedDescription(PATH, locale);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonical,
    url: canonical,
    name: heading,
    description: intro,
    inLanguage: locale,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    dateModified: dateModifiedFor(PATH),
    ...(listings.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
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
                  availability:
                    l.status === "reserved"
                      ? "https://schema.org/OutOfStock"
                      : "https://schema.org/InStock",
                },
              },
            })),
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MarketPageContent initialItems={initialItems} />
      <MarketCategoryLinks locale={locale} />
    </>
  );
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";

// Prerender the default area and refresh its listings hourly.
export const dynamic = "force-static";
export const revalidate = 3600;
