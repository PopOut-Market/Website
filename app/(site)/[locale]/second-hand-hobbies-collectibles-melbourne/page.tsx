import { MARKET_PAGE_SIZE } from "@/lib/market-product";
import { CategoryPageContent } from "@/components/category-page-content";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld";
import { categoryByPath, categoryCopy } from "@/lib/market-categories";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { localizedAlternates, SITE_ORIGIN, OG_IMAGE } from "@/lib/seo";
import { toLocalePath } from "@/lib/site-locale-routing";
import { fetchFeedListingPage } from "@/lib/supabase/server-feed";
import { COPY } from "@/lib/site-i18n";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dateModifiedFor } from "@/lib/content-dates";

const PATH = "/second-hand-hobbies-collectibles-melbourne";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  const category = categoryByPath(PATH);
  if (!category) return {};
  const copy = categoryCopy(category, locale);
  const selfPath = toLocalePath(PATH, locale);

  return {
    title: { absolute: copy.title },
    description: copy.description,
    alternates: { canonical: selfPath, languages: localizedAlternates(PATH) },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: `${SITE_ORIGIN}${selfPath}`,
      type: "website",
      siteName: "PopOut Market",
      images: [OG_IMAGE],
    },
  };
}

export default async function Page({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  const category = categoryByPath(PATH);
  if (!category) notFound();

  const t = COPY[locale];
  const copy = categoryCopy(category, locale);
  const feed = await fetchFeedListingPage({
    locale,
    limit: MARKET_PAGE_SIZE + 1,
    includeReserved: true,
    categoryTopId: category.topId,
  });

  const listings = feed?.slice(0, 24) ?? []; // Keep the existing structured-data inventory.
  const canonical = `${SITE_ORIGIN}${toLocalePath(PATH, locale)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": canonical,
    url: canonical,
    name: copy.h1,
    description: copy.description,
    inLanguage: locale,
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    dateModified: dateModifiedFor(PATH),
    // Emitted only when there is real inventory behind it.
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
      <BreadcrumbJsonLd
        items={[
          { name: "PopOut Market", path: "/" },
          { name: t.marketPageTitle, path: "/market" },
          { name: copy.h1, path: PATH },
        ]}
        locale={locale}
      />
      <CategoryPageContent category={category} listings={feed} />
    </>
  );
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";

// Prerendered per locale, refreshed hourly so the listings stay real without
// making the page dynamic for visitors or crawlers. `force-static` is required:
// without it Next 16 serves this route on demand and every crawler hit becomes a
// live database round-trip.
export const dynamic = "force-static";
export const revalidate = 3600;
