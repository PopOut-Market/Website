import { COPY, type Locale } from "@/lib/site-i18n";
import { fillStats } from "@/lib/site-stats";

/**
 * The site's own numbers as one dated sentence (`statsLine`, filled from
 * lib/site-stats.ts), shown on /about and on the indexable landing pages.
 *
 * Answer engines quote a page's own facts, and a dated, checkable count reads as
 * a fact where "fast-growing" reads as marketing. Every page shows the same
 * sentence from one source, so a new number is one edit in lib/site-stats.ts.
 *
 * Page bodies only. Keep the numbers out of titles, meta descriptions, H1s and
 * JSON-LD: those get quoted without their date, long after it has passed.
 *
 * Plain text built from hand-formatted numbers (lib/locale-format.ts), so it
 * renders the same on the server and in the browser and is safe inside client
 * components.
 */
export function SiteFacts({
  locale,
  className = "mt-4 text-base leading-relaxed text-gray-700",
}: {
  locale: Locale;
  className?: string;
}) {
  return <p className={className}>{fillStats(COPY[locale].statsLine, locale)}</p>;
}
