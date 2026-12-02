import { HousingPageContent } from "@/components/housing-page-content";
import { MarketCityHeading } from "@/components/market-city-heading";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { INNER_MAX, SHELL_X } from "@/lib/site-config";
import { localizedDescription, localizedMetadata, localizedTitle } from "@/lib/site-seo-copy";
import { fetchHousingFeedFirstPage } from "@/lib/supabase/server-feed";
import type { Metadata } from "next";
import { Suspense } from "react";

/**
 * Rent listings: the app's Housing feed (share rooms and entire places) as a page,
 * built like /market. The heading names the city with a switch, the area picker
 * and the listings follow the reader's city, and the first page is rendered here
 * on the server for Melbourne's centre so crawlers and the first paint see real
 * listings. Each card opens the listing's page, /housing/<id>.
 */

const PATH = "/housing";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return localizedMetadata(PATH, locale);
}

export default async function HousingPage({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  const heading = localizedTitle(PATH, locale)?.split("|")[0]?.trim() ?? "";
  const intro = localizedDescription(PATH, locale) ?? "";
  const initial = await fetchHousingFeedFirstPage();

  return (
    <>
      <section className={`${SHELL_X} w-full bg-surface-base pt-8`}>
        <div className={INNER_MAX}>
          <MarketCityHeading locale={locale} heading={heading} intro={intro} />
        </div>
      </section>
      <Suspense fallback={null}>
        <HousingPageContent initial={initial} />
      </Suspense>
    </>
  );
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";

// Prerendered and refreshed every five minutes, like the homepage's rooms: a
// static file for every visitor and crawler, never a database call per request.
export const dynamic = "force-static";
export const revalidate = 300;
