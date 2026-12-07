"use client";

import Image from "next/image";
import Link from "next/link";
import { BackNavLink } from "@/components/back-nav-link";
import { useSiteShell } from "@/components/site-chrome-context";
import { FOOTER_CONTACT_EMAIL } from "@/lib/site-config";
import { GUIDE_COPY, type GuideLocale } from "@/lib/grocery-guide-copy";
import { groupShopsByStreet } from "@/lib/grocery-guide-streets";
import type { GuideShop } from "@/lib/supabase/server-shops";

/**
 * The Melbourne CBD Asian grocery guide.
 *
 * ## Why this page exists
 *
 * SERP research found this the softest cluster in the whole audit: the strongest
 * English competitor lists five stores and was last updated in 2021, the
 * suburb-level results are directory scrapers and a business-for-sale ad, and no
 * one in any language aggregates Australia's physical Asian grocers. PopOut
 * already has the material — a hand-built directory with street-level photographs
 * — and already ships the languages the audience reads in.
 *
 * ## The rules this page is built to, and why each one is here
 *
 * - **No prices, ever.** Publishing an independent grocer's prices without that
 *   merchant opting in is on the absolute no-go list. It is also the one thing
 *   that would turn a directory page into a comparator, with everything that
 *   follows from that.
 * - **No opening hours, phone numbers, ratings, reviews, "known for" tags, owner
 *   names or shop size.** The app holds none of it. Every one would be invented,
 *   and a wrong opening hour wastes a real person's trip.
 * - **Nothing enriched from Google Maps, Street View, Yelp or a shop's own site.**
 * - **Neither chain supermarket in the directory is named anywhere on this page,
 *   not even to say they are excluded.** Naming a retailer you do not cover is
 *   the specific thing comparator guidance warns about.
 * - **The non-affiliation notice sits above the first shop, in body text.**
 *   Footer or terms placement is expressly *not* prominent disclosure. It must
 *   never be moved into a footer, an accordion, or fine print.
 * - **No count and no date in the title, H1 or static metadata.** Both are read
 *   live and can change without a deploy; baking them in guarantees they drift.
 * - **One page, not fourteen.** A URL per shop would be 14 x 4 near-empty pages.
 */

export function AsianGroceryGuideContent({
  shops,
  locale,
}: {
  shops: GuideShop[];
  locale: GuideLocale;
}) {
  const { localizePath, t } = useSiteShell();
  const copy = GUIDE_COPY[locale];

  const suburbList = [...new Set(shops.map((s) => s.suburb).filter(Boolean))].join(" · ");
  const fill = (s: string) =>
    s
      .replaceAll("{n}", String(shops.length))
      .replaceAll("{suburbList}", suburbList || "Melbourne CBD")
      .replaceAll("{email}", FOOTER_CONTACT_EMAIL);

  const groups = groupShopsByStreet(shops, copy.headings.elsewhere);

  return (
    <div className="flex min-h-0 flex-1 flex-col pb-12 pt-8 sm:pb-24 sm:pt-12">
      <div className="site-container site-prose">
        <BackNavLink href={localizePath("/")}>{t.footerBackHome}</BackNavLink>

        <h1 className="site-display mt-8 text-balance text-black">
          {copy.h1}
        </h1>
        <p className="site-body mt-6  text-black/65">{fill(copy.intro)}</p>

        {/* DISCLOSURE — body text, above the first shop, never collapsed.
            Position is not a style choice; see the header comment. */}
        <section
          aria-label={copy.headings.aboutThisList}
          className="site-section-start site-panel site-body  border border-black/5 bg-gray-50 text-black/70 shadow-card"
        >
          {fill(copy.disclosure)
            .split("\n\n")
            .map((para, i) => (
              <p key={i} className={i > 0 ? "mt-3" : undefined}>
                {para}
              </p>
            ))}
        </section>

        {/* THE LIST — above all prose. A reader who came for shops gets shops. */}
        <section className="site-section-start">
          <h2 className="site-h2 text-black">
            {copy.headings.shopList}
          </h2>
          <p className="site-meta mt-2 text-black/60">{fill(copy.listLabel)}</p>
          <p className="site-meta mt-1 text-black/60">{copy.orderingNote}</p>

          {groups.map((group) => (
            <div key={group.street} className="mt-8">
              <h3 className="site-title text-black/80">{group.street}</h3>
              <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {group.shops.map((shop) => (
                  <li
                    key={shop.id}
                    className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-card"
                  >
                    {shop.photoUrl ? (
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-raised">
                        <Image
                          src={shop.photoUrl}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="p-4">
                      <p className="site-body font-semibold text-black">
                        {shop.name}
                      </p>
                      <p className="site-meta mt-1 text-black/55">{shop.address}</p>
                      <p className="site-caption mt-2 text-black/35">{copy.shopKindLabel}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p className="site-caption mt-6 text-black/40">{copy.photoCredit}</p>
        </section>

        {/* CORRECTIONS / REMOVAL — the route a named business needs. */}
        <section className="site-section-start ">
          <h2 className="site-h2 text-black">
            {copy.headings.shopOwners}
          </h2>
          <p className="site-body mt-3 text-black/65">
            {fill(copy.correctionsBody)}
          </p>
        </section>

        {/* IN THE APP — last and short. */}
        <section className="site-section-start ">
          <h2 className="site-h2 text-black">
            {copy.headings.inApp}
          </h2>
          <p className="site-body mt-3 text-black/65">{copy.inAppBody}</p>
        </section>

        <nav aria-label={copy.headings.relatedLinks} className="mt-12 border-t border-black/5 pt-8">
          <h2 className="site-title uppercase tracking-wide text-black/50">
            {copy.headings.relatedLinks}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {[
              { path: "/melbourne-suburbs/melbourne-cbd", label: copy.related.cbd },
              { path: "/melbourne-suburbs/docklands", label: copy.related.docklands },
              { path: "/market", label: copy.related.market },
            ].map((link) => (
              <li key={link.path}>
                <Link
                  href={localizePath(link.path)}
                  className="site-meta inline-flex rounded-full border border-gray-300 bg-white px-4 py-2 font-medium text-gray-900 transition-colors hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
