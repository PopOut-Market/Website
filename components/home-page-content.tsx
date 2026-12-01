"use client";
import { Fragment, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  APP_STORE_BADGE_SRC,
  APP_STORE_URL,
  GOOGLE_PLAY_BADGE_SRC,
  GOOGLE_PLAY_URL,
} from "@/lib/site-config";
import { suburbDisplayName } from "@/lib/suburb-display";
import type { FeedListing } from "@/lib/supabase/server-feed";
import { useSiteShell } from "./site-chrome-context";
import { HomePhone } from "./home-phone";
import { HomeTrustChip } from "./home-trust-chip";
import { FreeDownloadLink } from "./free-download-link";
import "./home-page.css";

// PopOut's secondhand, room share and Trust Meter homepage. Only the phone and
// example profiles use demo people. Market and housing inventory are server-rendered.
function StoreLinks() {
  const { t } = useSiteShell();
  return (
    <div className="stores">
      <a href={APP_STORE_URL}>
        <Image
          src={APP_STORE_BADGE_SRC + "#svgView(viewBox(0,0,119.664,40))"}
          alt={t.appStoreAlt}
          width={120}
          height={40}
          unoptimized
        />
      </a>
      <a href={GOOGLE_PLAY_URL}>
        <Image
          src={GOOGLE_PLAY_BADGE_SRC + "#svgView(viewBox(0,0,2999,890))"}
          alt={t.googlePlayAlt}
          width={135}
          height={40}
          unoptimized
        />
      </a>
    </div>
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
          sizes="(max-width:600px) 65vw, 300px"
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
}: {
  rooms: { id: string; suburb: string; price: string }[];
  listings: (FeedListing & { priceLabel: string; titleParts: string[] })[];
}) {
  const { t, locale, localizePath } = useSiteShell();
  const h = t.home;
  return (
    <div className="pop-home" lang={locale}>
      <section className="w">
        <div className="hero">
          <HomePhone />
          <div className="heroCopy">
            <p className="cities">
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {h.cities}
            </p>
            <h1>
              {h.heroStart} <br />
              {h.heroMiddle} <em>{h.heroAccent}</em>
            </h1>
            <FreeDownloadLink className="pop-download mobile-download" />
            <StoreLinks />
          </div>
        </div>
      </section>
      <section className="cv">
        <div className="w two">
          <article id="second-hand" className="big">
            <div className="marketHeading">
              <h2>{h.secondhand}</h2>
              <Link className="marketLink" href={localizePath("/market")}>
                {t.homeMarketBrowseAll}
              </Link>
            </div>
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
                      <span className="itemTitle">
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
                      <div className="itemMeta">
                        <b>{item.priceLabel}</b>
                        {item.suburbName && <span>{suburbDisplayName(item.suburbName)}</span>}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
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
                        <small>{h.week}</small>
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
        <div className="w">
          <div className="big trust">
            <h2>
              {h.trustStart}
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
          <div>
            <h2>{h.close}</h2>
            <p>{h.closeSub}</p>
          </div>
          <StoreLinks />
        </div>
      </section>
    </div>
  );
}
