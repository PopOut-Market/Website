import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HousingDetailView } from "@/components/housing-detail-view";
import { localizedAlternates } from "@/lib/seo";
import { localeFromParams } from "@/lib/server-locale";
import { COPY } from "@/lib/site-i18n";
import { toLocalePath } from "@/lib/site-locale-routing";
import { getPublicHousingDetail } from "@/lib/supabase/public-housing";

// A withdrawn listing must disappear on the next request, including direct links.
export const dynamic = "force-dynamic";

type HousingPageProps = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: HousingPageProps): Promise<Metadata> {
  const { id } = await params;
  const locale = await localeFromParams(params);
  const path = `/housing/${encodeURIComponent(id)}`;
  return {
    title: COPY[locale].home.roomTitle,
    robots: { index: false, follow: true },
    alternates: { canonical: toLocalePath(path, locale), languages: localizedAlternates(path) },
  };
}

export default async function HousingPage({ params }: HousingPageProps) {
  const { id } = await params;
  const locale = await localeFromParams(params);
  // Only the listing's public facts reach the page: see getPublicHousingDetail.
  const detail = await getPublicHousingDetail(id, locale);
  if (!detail) notFound();
  return <HousingDetailView detail={detail} backHref={toLocalePath("/housing", locale)} />;
}
