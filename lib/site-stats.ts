import { formatCount, formatMonth } from "@/lib/locale-format";
import type { Locale } from "@/lib/site-i18n";

/**
 * Counts the site states about itself, each with the month it was true and where
 * it came from. They live here rather than in lib/site-i18n.ts so each number
 * sits in one place and always travels with its date: the copy there
 * (`statsLine`) is a template with {asOf}, {suburbs}, {verified}, {items} and
 * {downloads}. These are floors, never rounded up. Re-check against production
 * before raising one, and move `asOf` with it.
 *
 * The same sentence is shown on /about and on the indexable landing pages
 * (components/site-facts.tsx), so a change here reaches all of them at once.
 *
 * Production counts below leave out test and staff accounts.
 */
export const SITE_STATS = {
  asOf: { year: 2026, month: 12 },
  /**
   * Suburbs open in the app. 2,324 rows with `is_active` in `suburbs` on
   * 2026-12-03: Melbourne 336, Sydney 941, Brisbane 651, Perth 396.
   */
  suburbs: 2300,
  /**
   * People who have verified with an Australian mobile number and a one-time
   * location check: 1,642 accounts with a location check on record on 2026-12-03.
   * Some have closed their accounts since, so the copy says "have verified", never
   * "active users".
   */
  verified: 1600,
  /**
   * Items listed since launch (first listing 2026-04-28), counting every
   * published listing whatever happened to it later: sold here or elsewhere,
   * removed by the seller, taken down. 3,476 non-draft rows in `posts` on
   * 2026-12-03.
   */
  itemsListed: 3400,
  /**
   * App Store and Google Play downloads combined, as supplied by the owner on
   * 2026-12-03. Always name both stores together, never one.
   */
  downloads: 5000,
} as const;

/** Fill a stats template ({asOf}, {suburbs}, {verified}, {items}, {downloads}) for one locale. */
export function fillStats(template: string, locale: Locale): string {
  return template
    .replaceAll("{asOf}", formatMonth(SITE_STATS.asOf.year, SITE_STATS.asOf.month, locale))
    .replaceAll("{suburbs}", formatCount(SITE_STATS.suburbs, locale))
    .replaceAll("{verified}", formatCount(SITE_STATS.verified, locale))
    .replaceAll("{items}", formatCount(SITE_STATS.itemsListed, locale))
    .replaceAll("{downloads}", formatCount(SITE_STATS.downloads, locale));
}
