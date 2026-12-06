"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HomeTrustChip } from "@/components/home-trust-chip";
import { ListingAppButton } from "@/components/listing-qr-dialog";
import { ListingIcon, type ListingIconName } from "@/components/listing-icons";
import { SuburbBoundaryMap } from "@/components/suburb-boundary-map";
import type { ListingDetailCopy } from "@/lib/listing-detail-copy";
import type { MarketPostDetail } from "@/lib/market-post-detail";
import "./market-listing.css";

/**
 * The listing page (/market/p/<id>), drawn after the app's own listing screen
 * (app-v2 PostDetailScreen and src/ui/Listing*): the photo carousel with back and
 * share over it, then the seller, title and price, description, where to meet up
 * and the seller's other listings as cards on the grey canvas, then the bottom
 * bar. The one difference is the bar: the web cannot chat, so Chat becomes the
 * download button (store codes on a computer, the store on a phone), and the
 * heart, which asks a guest to sign up in the app, does the same.
 *
 * On a phone it is the app's single column. A computer gets the photos on the
 * left and the cards beside them, with the bar kept in view under the cards.
 */

/** Production share links, as the app builds them (SHARE_LINK_BASE in app-v2). */
const SHARE_LINK_BASE = "https://www.popoutmarket.com.au/l/";
const DEFAULT_AVATARS = new Set(["cockatoo", "kangaroo", "koala", "quokka", "wombat"]);

/** The app's relative time (formatRelativeTime.ts): minutes, hours, days, weeks, months. */
function timeAgo(iso: string | null, copy: ListingDetailCopy): string | null {
  const created = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(created)) return null;
  const minutes = Math.floor((Date.now() - created) / 60_000);
  if (minutes < 1) return copy.justNow;
  if (minutes < 60) return copy.minutesAgo.replace("{minutes}", String(minutes));
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return copy.hoursAgo.replace("{hours}", String(hours));
  const days = Math.floor(hours / 24);
  if (days < 7) return copy.daysAgo.replace("{days}", String(days));
  if (days < 30) return copy.weeksAgo.replace("{weeks}", String(Math.floor(days / 7)));
  return copy.monthsAgo.replace("{months}", String(Math.max(1, Math.floor(days / 30))));
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={className ? `listing-card ${className}` : "listing-card"}>
      {children}
    </section>
  );
}

export function CardHeading({ icon, children }: { icon: ListingIconName; children: ReactNode }) {
  return (
    <h2 className="listing-heading">
      <ListingIcon name={icon} size={20} />
      {children}
    </h2>
  );
}

export function Hero({
  photos,
  title,
  onBack,
  share,
  shareLabel,
  backLabel,
  unoptimized,
  badges,
}: {
  photos: string[];
  title: string;
  onBack: () => void;
  share: (() => void) | null;
  shareLabel: string;
  backLabel: string;
  /** Photos behind a signing redirect (housing), which the image optimizer cannot follow. */
  unoptimized?: boolean;
  /** Per photo, the room it shows (housing), named in a badge at the bottom left. */
  badges?: (string | null)[];
}) {
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  const goTo = (index: number) => {
    const node = track.current;
    if (node) node.scrollTo({ left: index * node.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="listing-hero">
      <div
        ref={track}
        className="listing-photos"
        onScroll={(event) => {
          const node = event.currentTarget;
          setPage(Math.round(node.scrollLeft / Math.max(1, node.clientWidth)));
        }}
      >
        {photos.map((src, index) => (
          <div className="listing-photo" key={src}>
            <Image
              src={src}
              alt={index === 0 ? title : ""}
              fill
              sizes="(max-width: 767px) 100vw, 528px"
              priority={index === 0}
              unoptimized={unoptimized}
            />
          </div>
        ))}
      </div>
      <div className="listing-float">
        <button type="button" className="listing-round" aria-label={backLabel} onClick={onBack}>
          <ListingIcon name="CaretLeft" size={28} weight="bold" />
        </button>
        {share && (
          <button type="button" className="listing-round" aria-label={shareLabel} onClick={share}>
            <ListingIcon name="ShareFat" size={28} weight="bold" />
          </button>
        )}
      </div>
      {badges?.[page] && (
        <span className="listing-photo-badge">
          <ListingIcon name="House" size={16} />
          {badges[page]}
        </span>
      )}
      {photos.length > 1 && (
        <div className="listing-dots">
          {photos.map((src, index) => (
            <button
              type="button"
              key={src}
              aria-label={`${index + 1} / ${photos.length}`}
              aria-current={index === page ? "true" : undefined}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SellerCard({ detail, copy }: { detail: MarketPostDetail; copy: ListingDetailCopy }) {
  const { seller } = detail;
  const [photoFailed, setPhotoFailed] = useState(false);
  const animal =
    seller.defaultAvatar && DEFAULT_AVATARS.has(seller.defaultAvatar)
      ? `/images/avatars/${seller.defaultAvatar}.webp`
      : null;
  const avatar = seller.photoUrl && !photoFailed ? seller.photoUrl : animal;
  return (
    <Card className="listing-seller">
      <span className="listing-avatar">
        {avatar ? (
          <Image src={avatar} alt="" width={56} height={56} onError={() => setPhotoFailed(true)} />
        ) : (
          <span aria-hidden="true">?</span>
        )}
      </span>
      <span className="listing-seller-text">
        <b>{seller.nickname}</b>
        {seller.suburb && <span>{seller.suburb}</span>}
      </span>
      {seller.hasRecord === false ? (
        <HomeTrustChip score={300} newUserLabel={copy.newUser} />
      ) : (
        seller.trustScore !== null && <HomeTrustChip score={seller.trustScore} />
      )}
    </Card>
  );
}

export function MarketListingView({
  detail,
  copy,
  backHref,
  listingHref,
}: {
  detail: MarketPostDetail;
  copy: ListingDetailCopy;
  /** Where Back goes when the reader did not arrive from this site. */
  backHref: string;
  listingHref: (id: string) => string;
}) {
  const router = useRouter();
  const [showOriginal, setShowOriginal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ago, setAgo] = useState<string | null>(null);

  // Relative time is computed in the browser, after mount, like the app's.
  useEffect(() => setAgo(timeAgo(detail.createdAt, copy)), [detail.createdAt, copy]);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const title = showOriginal && detail.original ? detail.original.title : detail.title;
  const description =
    showOriginal && detail.original ? detail.original.description : detail.description;
  const status =
    detail.status === "sold" ? "sold" : detail.status === "reserved" ? "reserved" : "available";
  const statusLabel = { available: copy.available, reserved: copy.reserved, sold: copy.sold }[
    status
  ];
  const views =
    detail.viewCount === null
      ? null
      : (detail.viewCount === 1 ? copy.viewsOne : copy.viewsOther).replace(
          "{count}",
          detail.viewCount.toLocaleString("en-AU"),
        );

  const goBack = () => {
    // Back through this site's own history when the reader came from it; a shared
    // link opened fresh goes to the market instead of leaving the site.
    const fromHere = document.referrer.startsWith(window.location.origin);
    if (fromHere && window.history.length > 1) router.back();
    else router.push(backHref);
  };

  const shareUrl = detail.shareToken ? SHARE_LINK_BASE + detail.shareToken : null;
  const share = shareUrl
    ? async () => {
        if (navigator.share) {
          try {
            await navigator.share({ title: detail.title, url: shareUrl });
          } catch {
            // Dismissed: nothing to do.
          }
          return;
        }
        try {
          await navigator.clipboard.writeText(shareUrl);
          setCopied(true);
        } catch {
          window.prompt(copy.share, shareUrl);
        }
      }
    : null;

  const meetupLine = detail.meetupPoint
    ? detail.meetupLabel
    : detail.areaLabel
      ? copy.inSuburb.replace("{suburb}", detail.areaLabel)
      : null;
  const showMap = Boolean(detail.meetupPoint || (detail.suburbId ?? 0) > 0);

  return (
    <div className="listing">
      <div className="listing-inner">
        <div className="listing-media">
          {detail.photoUrls.length > 0 ? (
            <Hero
              photos={detail.photoUrls}
              title={detail.title}
              onBack={goBack}
              share={share}
              shareLabel={copy.share}
              backLabel={copy.back}
            />
          ) : (
            <div className="listing-float listing-float-plain">
              <button
                type="button"
                className="listing-round"
                aria-label={copy.back}
                onClick={goBack}
              >
                <ListingIcon name="CaretLeft" size={28} />
              </button>
              {share && (
                <button
                  type="button"
                  className="listing-round"
                  aria-label={copy.share}
                  onClick={share}
                >
                  <ListingIcon name="ShareFat" size={28} />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="listing-body">
          <div className="listing-cards">
            <SellerCard detail={detail} copy={copy} />

            <Card className="listing-header">
              <div>
                <h1 className="listing-title">{title}</h1>
                <p className="listing-price">{detail.priceLabel}</p>
              </div>
              <div className="listing-tags">
                <span className={`listing-chip ${status}`}>{statusLabel}</span>
                {detail.categoryText && (
                  <span className="listing-chip category">{detail.categoryText}</span>
                )}
              </div>
              <div className="listing-meta">
                <span className="listing-meta-main">
                  {ago && <span>{ago} ·</span>}
                  {views && (
                    <span className="listing-views">
                      <ListingIcon name="Eye" size={16} />
                      {views}
                    </span>
                  )}
                </span>
                {detail.original && (
                  <button
                    type="button"
                    className="listing-translate"
                    onClick={() => setShowOriginal((value) => !value)}
                  >
                    {copy.translated} ·{" "}
                    <b>{showOriginal ? copy.seeTranslation : copy.seeOriginal}</b>
                  </button>
                )}
              </div>
            </Card>

            {description && (
              <Card>
                <CardHeading icon="TextAlignLeft">{copy.description}</CardHeading>
                <p className="listing-description">{description}</p>
              </Card>
            )}

            <Card>
              <CardHeading icon="MapPin">{copy.meetup}</CardHeading>
              {meetupLine && <p className="listing-meetup-line">{meetupLine}</p>}
              {showMap && (
                <div className="listing-map">
                  <SuburbBoundaryMap
                    suburbId={detail.suburbId ?? 0}
                    center={
                      detail.suburbCentroid
                        ? [detail.suburbCentroid.lat, detail.suburbCentroid.lng]
                        : null
                    }
                    marker={
                      detail.meetupPoint ? [detail.meetupPoint.lat, detail.meetupPoint.lng] : null
                    }
                    variant="app"
                    title={meetupLine ?? copy.meetup}
                    className="listing-map-canvas"
                  />
                </div>
              )}
            </Card>

            {detail.otherItems.length > 0 && (
              <Card className="listing-more">
                <CardHeading icon="ShoppingBag">{copy.moreFromSeller}</CardHeading>
                <ul className="listing-more-row">
                  {detail.otherItems.map((item) => (
                    <li key={item.id}>
                      <Link href={listingHref(item.id)}>
                        <span className="listing-more-photo">
                          {item.imageUrl && <Image src={item.imageUrl} alt="" fill sizes="120px" />}
                        </span>
                        <span className="listing-more-title">{item.title}</span>
                        <b className="listing-more-price">{item.priceLabel}</b>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>

          {/* Phone: this listing in the app, or the store. Computer: its QR code. */}
          <div className="listing-bar">
            <ListingAppButton
              token={detail.shareToken}
              className="listing-heart"
              label={copy.download}
            >
              <ListingIcon name="Heart" size={24} />
            </ListingAppButton>
            <ListingAppButton token={detail.shareToken} className="listing-download" chat>
              {copy.startChat}
            </ListingAppButton>
          </div>
        </div>
      </div>
      <p className="listing-toast" role="status" aria-live="polite">
        {copied ? copy.copied : ""}
      </p>
    </div>
  );
}
