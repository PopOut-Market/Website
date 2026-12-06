import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld";
import { ExplorePageContent } from "@/components/explore-page-content";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { localizedMetadata } from "@/lib/site-seo-copy";
import type { Metadata } from "next";

const PATH = "/explore";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return localizedMetadata(PATH, locale);
}

export default async function ExplorePage({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  return (
    <>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: "Home", path: "/" },
          { name: "Explore", path: PATH },
        ]}
      />
      <ExplorePageContent />
    </>
  );
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";
export const dynamic = "force-static";
