import type { Metadata } from "next";
import { WhyPopoutPageContent } from "@/components/why-popout-page-content";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { localizedMetadata } from "@/lib/site-seo-copy";
import { whyPopoutCopy } from "@/lib/why-popout-copy";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return localizedMetadata("/why-popout", await localeFromParams(params));
}

export default async function WhyPopoutPage({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  return <WhyPopoutPageContent copy={whyPopoutCopy[locale]} locale={locale} />;
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";
export const dynamic = "force-static";
