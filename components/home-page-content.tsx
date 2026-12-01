"use client";
import { Fragment, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/site-config";
import { isGuideLocale } from "@/lib/grocery-guide-copy";
import { MARKET_SUBURBS } from "@/lib/site-suburbs";
import { suburbSeoPath } from "@/lib/suburb-seo-pages";
import { suburbDisplayName } from "@/lib/suburb-display";
import type { FeedListing } from "@/lib/supabase/server-feed";
import { useSiteShell } from "./site-chrome-context";
import { HomePhone } from "./home-phone";
import { HomeTrustChip } from "./home-trust-chip";
import { FreeDownloadLink } from "./free-download-link";
import "./home-page.css";

// PopOut's secondhand, room share and Trust Meter homepage. Only the phone and
// example profiles use demo people. Market inventory and Explore come from SSR.
function StoreLinks() {
  return (
    <>
      <FreeDownloadLink className="pop-download mobile-download" />
      <div className="stores">
        <a href={APP_STORE_URL}>App Store</a>
        <a href={GOOGLE_PLAY_URL}>
          <span aria-hidden="true">▶ </span>Google Play
        </a>
      </div>
    </>
  );
}
function ListingPhoto({ src }: { src: string | null }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  return (
    <div className="im">
      {src && src !== failedSrc ? (
        <Image
          src={src}
          unoptimized={src.startsWith("/l/")}
          fill
          alt=""
          sizes="(max-width:600px) 28vw, 150px"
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
function Points({ items }: { items: string[] }) {
  return (
    <ul className="pts">
      {items.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );
}
export function HomePageContent({
  listings,
  rooms,
  suburbNames,
}: {
  rooms: { id: string; suburb: string; price: string }[];
  listings: (FeedListing & { priceLabel: string; titleParts: string[] })[];
  suburbNames: string[];
}) {
  const { t, locale, localizePath } = useSiteShell();
  const h = t.home;
  const linkedSuburbs = MARKET_SUBURBS.filter((suburb) =>
    suburbNames.some((name) => name.toLowerCase() === suburbDisplayName(suburb).toLowerCase()),
  );
  return (
    <div className="pop-home" lang={locale}>
      <section className="w">
        <div className="hero">
          <HomePhone />
          <div className="heroCopy">
            <h1>
              {h.heroStart} <br />
              {h.heroMiddle} <em>{h.heroAccent}</em>
            </h1>
            <StoreLinks />
            <p className="cities">{h.cities}</p>
          </div>
        </div>
      </section>
      <section className="cv">
        <div className="w two">
          <article id="second-hand" className="big">
            <h2>{h.secondhand}</h2>
            <Points items={h.secondPoints} />
            <ul className="mini">
              {listings.map((item) => (
                <li key={item.id}>
                  <Link
                    href={localizePath(`/market/p/${encodeURIComponent(item.id)}`)}
                    rel="nofollow"
                  >
                    <ListingPhoto src={item.imageUrl} />
                    <div className="tx">
                      <b>{item.priceLabel}</b>
                      {item.titleParts.map((part, index) => (
                        <Fragment key={index}>
                          {index > 0 &&
                            /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(
                              part,
                            ) && <wbr />}
                          {part}
                        </Fragment>
                      ))}
                      {item.suburbName && ` · ${suburbDisplayName(item.suburbName)}`}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="marketLink" href={localizePath("/market")}>
              {t.homeMarketBrowseAll}
            </Link>
          </article>
          <article id="room-share" className="big">
            <h2>{h.roomTitle}</h2>
            <Points items={h.roomPoints} />
            <ul className="mini">
              {rooms.map((room) => (
                <li key={room.id}>
                  <a href={`/l/h-${room.id}`} rel="nofollow">
                    <ListingPhoto src={`/l/h-${room.id}/photo`} />
                    <div className="tx">
                      <b>
                        {room.price}
                        {h.week}
                      </b>
                      {suburbDisplayName(room.suburb)}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>
      <section id="trust-meter" className="wh">
        <div className="w trust">
          <h2>
            {h.trustStart} <em>{h.trustAccent}</em>
          </h2>
          <p>{h.trustBody}</p>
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
      </section>
      <section className="w closing">
        <div className="band">
          <div>
            <h2>{h.close}</h2>
            <p>{h.closeSub}</p>
          </div>
          <StoreLinks />
        </div>
      </section>
      <nav className="w explore" aria-label={h.explore}>
        <b>{h.explore}</b>
        {linkedSuburbs.map((s) => (
          <Link key={s} href={localizePath(suburbSeoPath(s))}>
            {suburbDisplayName(s)}
          </Link>
        ))}
        <Link href={localizePath("/melbourne-suburbs")}>{t.homeCoverageCta}</Link>
        {isGuideLocale(locale) && (
          <Link href={localizePath("/melbourne-cbd-asian-grocery-guide")}>{t.homeShopsCta}</Link>
        )}
      </nav>
    </div>
  );
}
