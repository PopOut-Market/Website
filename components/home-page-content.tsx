"use client";
import { Fragment, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { suburbDisplayName } from "@/lib/suburb-display";
import type { FeedListing, HomeHousingListing } from "@/lib/supabase/server-feed";
import { useSiteShell } from "./site-chrome-context";
import { HomePhone } from "./home-phone";
import { HomeTrustChip } from "./home-trust-chip";
import { HomeCityTyper } from "./home-city-typer";
import { FreeDownloadLink } from "./free-download-link";
import { StoreLinks } from "./home-store-links";
import "./home-page.css";
import "./home-inventory.css";
import "./home-quokka.css";

// PopOut's secondhand, room share and Trust Meter homepage. Only the phone and
// example profiles use demo people. Market and housing inventory are server-rendered.
function ListingPhoto({ src }: { src: string | null }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <div className="inventory-photo">
      {src && src !== failedSrc ? (
        <Image
          src={src}
          unoptimized={src.startsWith("/l/")}
          fill
          alt=""
          sizes="(max-width: 600px) 34vw, (max-width: 900px) 31vw, 250px"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <svg
          aria-hidden="true"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          className="text-pop-secondary"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="9" cy="9" r="2" />
          <path d="m4 18 5-5 3 3 4-6 5 7" />
        </svg>
      )}
    </div>
  );
}
function InventorySection({
  id,
  title,
  points,
  action,
  children,
}: {
  id: "second-hand" | "room-share";
  title: string;
  points: string[];
  action?: ReactNode;
  children: ReactNode;
}) {
  // Each category keeps the rounded feed-coloured panel shared with Trust Meter.
  return (
    <section id={id} aria-labelledby={`${id}-title`} tabIndex={-1} className="big inventory-panel">
      <div className="inventory-head">
        <h2 id={`${id}-title`}>{title}</h2>
        {action}
      </div>
      {children}
      <ul className="inventory-notes">
        {points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </section>
  );
}
export function HomePageContent({
  listings,
  rooms,
}: {
  rooms: HomeHousingListing[];
  listings: (FeedListing & { priceLabel: string; titleParts: string[] })[];
}) {
  const { t, locale, localizePath } = useSiteShell();
  const h = t.home;
  return (
    <div className="pop-home" lang={locale}>
      <section className="w">
        <div className="hero">
          <HomePhone />
          <div className="hero-copy">
            <h1>
              {h.heroStart} <br />
              {h.heroMiddle}{" "}
              <em>
                {h.heroCityLead}
                <HomeCityTyper names={h.heroCityNames} />
              </em>
            </h1>
            <FreeDownloadLink className="pop-download mobile-download" />
            <StoreLinks />
          </div>
        </div>
      </section>
      <div className="cv">
        <div className="w two">
          <InventorySection
            id="second-hand"
            title={h.secondhand}
            points={h.secondPoints}
            action={
              <Link className="market-link" href={localizePath("/market")}>
                {t.homeMarketBrowseAll}
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12h15m-6-6 6 6-6 6" />
                </svg>
              </Link>
            }
          >
            {listings.length ? (
              <ul className="inventory-grid">
                {listings.map((item) => (
                  <li key={item.id}>
                    <Link
                      className="inventory-card"
                      href={localizePath(`/market/p/${encodeURIComponent(item.id)}`)}
                      rel="nofollow"
                    >
                      <ListingPhoto src={item.imageUrl} />
                      <div className="inventory-info">
                        <span className="item-title">
                          {item.titleParts.map((part, index) => (
                            <Fragment key={index}>
                              {index > 0 &&
                                /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(
                                  part,
                                ) && <wbr />}
                              {part}
                            </Fragment>
                          ))}
                        </span>
                        <div className="item-meta">
                          <strong className="inventory-price">{item.priceLabel}</strong>
                          {item.suburbName && <span>{suburbDisplayName(item.suburbName)}</span>}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="inventory-empty">{t.marketSupabaseEmpty}</p>
            )}
          </InventorySection>
          <InventorySection
            id="room-share"
            title={h.roomTitle}
            points={h.roomPoints}
            action={
              <Link className="market-link" href={localizePath("/housing")}>
                {t.homeHousingBrowseAll}
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12h15m-6-6 6 6-6 6" />
                </svg>
              </Link>
            }
          >
            {rooms.length ? (
              <ul className="inventory-grid">
                {rooms.map((room) => (
                  <li key={room.id}>
                    <Link
                      className="inventory-card"
                      href={localizePath(`/housing/${encodeURIComponent(room.id)}`)}
                      rel="nofollow"
                    >
                      <ListingPhoto src={`/l/h-${encodeURIComponent(room.id)}/photo`} />
                      <div className="inventory-info">
                        <div className="weekly-rent">
                          <strong className="inventory-price">{room.price}</strong>
                          <small>{h.week}</small>
                        </div>
                        <div className="room-meta">
                          <span>{t.housing[room.kind]}</span>
                          <span>{suburbDisplayName(room.suburb)}</span>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="inventory-empty">{t.housing.empty}</p>
            )}
          </InventorySection>
        </div>
      </div>
      <section id="trust-meter" tabIndex={-1} aria-labelledby="trust-meter-title" className="wh">
        <div className="w">
          <div className="big trust">
            <h2 id="trust-meter-title">
              {h.trustStart}
              {locale === "ja" && <wbr />}
              <em>{h.trustAccent}</em>
              {h.trustEnd}
            </h2>
            <p>
              {Array.isArray(h.trustBody)
                ? h.trustBody.map((phrase, i) => (
                    <Fragment key={phrase}>
                      {i > 0 && <wbr />}
                      {phrase}
                    </Fragment>
                  ))
                : h.trustBody}
            </p>
            <div className="levels">
              {[180, 426, 780].map((score, i) => (
                <div className="level" key={score}>
                  <div className="profile">
                    <span className="av" aria-hidden="true">
                      {["😶", "🙂", "😄"][i]}
                    </span>
                    <b>{[h.nick, "Mia", "Jun"][i]}</b>
                    <HomeTrustChip score={score} />
                  </div>
                  <div className="cap">{h.captions[i]}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="w closing">
        <div className="band">
          <h2>{h.close}</h2>
          <StoreLinks />
        </div>
      </section>
    </div>
  );
}
