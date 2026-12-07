import Link from "next/link";
import { MARKET_CATEGORIES, CATEGORY_COPY } from "@/lib/market-categories";
import { toLocalePath } from "@/lib/site-locale-routing";
import type { Locale } from "@/lib/site-i18n";

/** Crawlable category links below the market feed and its pagination. */
export function MarketCategoryLinks({
  locale,
  excludePath,
}: {
  locale: Locale;
  excludePath?: string;
}) {
  const categoriesHeading = excludePath
    ? CATEGORY_COPY[locale].otherCategories
    : CATEGORY_COPY[locale].browseByCategory;

  return (
    <section className="w-full bg-surface-raised py-12">
      <div className="site-container">
        <nav aria-label={categoriesHeading}>
          <h2 className="site-title text-pop-ink">{categoriesHeading}</h2>
          <ul className="mt-3 grid auto-rows-fr grid-cols-5 gap-2 mobile:grid-cols-2">
            {MARKET_CATEGORIES.filter((category) => category.path !== excludePath).map((c) => (
              <li key={c.path} className="min-w-0">
                <Link
                  href={toLocalePath(c.path, locale)}
                  className="flex h-full min-h-12 items-center justify-center rounded-(--site-radius-panel) bg-white px-3 py-2 text-center site-body font-semibold wrap-anywhere text-pop-ink transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                >
                  {c.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
