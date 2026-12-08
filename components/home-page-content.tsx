"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { FeedListing } from "@/lib/feed-listing";
import type { HousingFeedItem } from "@/lib/housing-feed";
import { housingCardCopy } from "@/lib/housing-card-copy";
import { CITY_NAMES, MARKET_CITIES } from "@/lib/market-cities";
import { suburbDisplayName } from "@/lib/suburb-display";
import { HomePhone } from "./home-phone";
import { StoreLinks } from "./home-store-links";
import { HousingCard } from "./housing-card";
import { MarketProductCard } from "./market-product-card";
import { useSiteShell } from "./site-chrome-context";
import "./home-page.css";
import "./home-inventory.css";

function ComparisonColumn({
  label,
  rows,
  popout = false,
}: {
  label: string;
  rows: string[];
  popout?: boolean;
}) {
  return (
    <div className={popout ? "comparison-popout" : "comparison-usual"}>
      <h3>{label}</h3>
      <ul>
        {rows.map((row) => (
          <li key={row}>
            <span aria-hidden="true">{popout ? "✓" : "✕"}</span>
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}

function InventoryPanel({
  id,
  title,
  href,
  children,
}: {
  id: string;
  title: string;
  href: string;
  children: ReactNode;
}) {
  const { t } = useSiteShell();
  return (
    <section id={id} className="inventory-panel" aria-labelledby={id + "-title"} tabIndex={-1}>
      <div className="inventory-head">
        <h2 id={id + "-title"} className="site-h3">
          {title}
        </h2>
        <Link href={href}>
          {t.home.browse}
          <span className="sr-only"> · {title}</span> <span aria-hidden="true">→</span>
        </Link>
      </div>
      {children}
    </section>
  );
}

export function HomePageContent({
  listings,
  rooms,
}: {
  listings: FeedListing[];
  rooms: HousingFeedItem[];
}) {
  const { t, locale, localizePath } = useSiteShell();
  const h = t.home;
  return (
    <div className="pop-home site-container" lang={locale}>
      <section className="hero">
        <div className="hero-copy">
          <p className="home-eyebrow">
            {h.secondhand} · {h.roomNav}
          </p>
          <h1 className="site-display">
            {h.headlineLead}
            <em>{h.headlineAccent}</em>
          </h1>
          <ul className="home-cities">
            {MARKET_CITIES.map((city) => (
              <li key={city.id}>{CITY_NAMES[locale][city.id]}</li>
            ))}
          </ul>
          <StoreLinks />
        </div>
        <HomePhone />
      </section>
      <section
        className="home-comparison"
        id="trust-meter"
        aria-labelledby="comparison-title"
        tabIndex={-1}
      >
        <h2 className="site-h2" id="comparison-title">
          {h.comparisonTitle}
        </h2>
        <div className="comparison-columns">
          <ComparisonColumn label={h.usualApps} rows={h.usualRows} />
          <ComparisonColumn label="PopOut" rows={h.popoutRows} popout />
        </div>
        <Link href={localizePath("/why-popout")}>
          {h.whyLink} <span aria-hidden="true">→</span>
        </Link>
      </section>
      <div className="home-inventory">
        <InventoryPanel id="second-hand" title={h.secondhand} href={localizePath("/market")}>
          {listings.length ? (
            <ul className="home-market-grid">
              {listings.map((item) => (
                <li key={item.id}>
                  <MarketProductCard
                    product={item}
                    href={localizePath(`/market/p/${encodeURIComponent(item.id)}`)}
                    regionLabel={item.suburbName && suburbDisplayName(item.suburbName)}
                    nofollow
                    titleAs="p"
                    sizes="(max-width: 600px) 40vw, (max-width: 1056px) 14vw, 150px"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p>{t.marketSupabaseEmpty}</p>
          )}
        </InventoryPanel>
        <InventoryPanel id="room-share" title={h.roomTitle} href={localizePath("/housing")}>
          {rooms.length ? (
            <ul className="home-housing-grid">
              {rooms.map((item) => (
                <li key={item.id}>
                  <HousingCard
                    nofollow
                    item={item}
                    href={localizePath(`/housing/${encodeURIComponent(item.id)}`)}
                    copy={housingCardCopy[locale]}
                    locale={locale}
                    timeZone="Australia/Melbourne"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <p>{t.housing.empty}</p>
          )}
        </InventoryPanel>
      </div>
      <section className="home-closing">
        <h2 className="site-h2">{h.close}</h2>
        <StoreLinks />
      </section>
    </div>
  );
}
