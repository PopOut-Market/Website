import { HousingPageContent } from "@/components/housing-page-content";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { localizedMetadata } from "@/lib/site-seo-copy";
import { fetchHousingFeedFirstPage } from "@/lib/supabase/server-feed";
import type { Metadata } from "next";

const PATH = "/housing";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return localizedMetadata(PATH, locale);
}

export default async function HousingPage() {
  const initial = await fetchHousingFeedFirstPage();
  return <HousingPageContent initial={initial} />;
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";

// Prerendered and refreshed every five minutes, like the homepage's rooms: a
// static file for every visitor and crawler, never a database call per request.
export const dynamic = "force-static";
export const revalidate = 300;
