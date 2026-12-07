"use client";

import Link from "next/link";
import { useState } from "react";
import { ListingIcon, type ListingIconName } from "@/components/listing-icons";
import type { HousingCardCopy } from "@/lib/housing-card-copy";
import { housingCoverUrl, type HousingFeedItem, type HousingRoom } from "@/lib/housing-feed";
import { fixedRents, rentList } from "@/lib/housing-rent";
import { MARKET_CITIES } from "@/lib/market-cities";
import type { Locale } from "@/lib/site-i18n";
import "./housing-card.css";

/**
 * A rent listing card, after the app's (app-v2 HousingCard, HousingCardMeta,
 * shared/utils/housingCardPresentation.ts): the cover with its move-in badge, the
 * weekly rent, then one line of facts. Left out on purpose: the floor-plan tile the
 * app draws in the corner, which needs its whole plan renderer.
 */

const NUMBER_LOCALE: Record<Locale, string> = {
  en: "en-AU",
  "zh-Hans": "zh-CN",
  "zh-Hant": "zh-TW",
  ko: "ko-KR",
  ja: "ja-JP",
  vi: "vi-VN",
  fr: "fr-FR",
  es: "es-ES",
};

/** The app's formatPrice: whole dollars bare, otherwise two decimals; always "$". */
function dollars(cents: number): string {
  const whole = cents % 100 === 0;
  return `$${(cents / 100).toLocaleString("en-AU", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}

/** Rooms still on offer. */
function remaining(item: HousingFeedItem): HousingRoom[] {
  return item.rooms.filter((room) => room && !room.taken);
}

/**
 * Each weekly rent on offer as its own fixed figure ("$320 · $350"), with a share's
 * couple rents labelled apart. Never "$400 – $500": the app's housingCardPrice prints
 * that range, and a rental ad may state only fixed rents (lib/housing-rent.ts).
 */
export function housingPrice(
  item: HousingFeedItem,
): { single: string | null; couple: string | null } | null {
  const open = remaining(item);
  const single = fixedRents(open.map((room) => room.rent_cents));
  const couple =
    item.kind === "rooms"
      ? fixedRents(open.filter((room) => room.two_people_ok).map((room) => room.couple_rent_cents))
      : [];
  if (!single.length && !couple.length) return null;
  return {
    single: single.length ? rentList(single, dollars) : null,
    couple: couple.length ? rentList(couple, dollars) : null,
  };
}

/** "Available now", or "From 5 Jan" by the earliest room, judged in the listing's city. */
function moveIn(item: HousingFeedItem, copy: HousingCardCopy, locale: Locale, timeZone: string) {
  const dates = remaining(item)
    .map((room) => room.available_from)
    .filter((date): date is string => typeof date === "string" && date.length >= 10)
    .sort();
  const earliest = dates[0];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date());
  if (!earliest || earliest.slice(0, 10) <= today) return copy.availableNow;
  const date = new Intl.DateTimeFormat(NUMBER_LOCALE[locale], {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${earliest.slice(0, 10)}T00:00:00Z`));
  return copy.from.replace("{date}", date);
}

/** The app's formatFeedPostTime. */
function postedAgo(iso: string | null, copy: HousingCardCopy): string | null {
  const at = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(at)) return null;
  const minutes = Math.floor((Date.now() - at) / 60_000);
  const value = (template: string, n: number) => template.replace("{value}", String(n));
  if (minutes < 1) return copy.agoJustNow;
  if (minutes < 60)
    return minutes === 1 ? copy.agoOneMinuteAgo : value(copy.agoMinutesAgo, minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? copy.agoOneHourAgo : value(copy.agoHoursAgo, hours);
  const days = Math.floor(hours / 24);
  if (days === 1) return copy.agoYesterday;
  if (days < 7) return value(copy.agoDaysAgo, days);
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return weeks === 1 ? copy.agoOneWeekAgo : value(copy.agoWeeksAgo, weeks);
  }
  const months = Math.max(1, Math.floor(days / 30));
  return months === 1 ? copy.agoOneMonthAgo : value(copy.agoMonthsAgo, months);
}

/** A share's rooms: all private, all shared, or both. */
function roomType(item: HousingFeedItem, copy: HousingCardCopy): string | null {
  const kinds = new Set(remaining(item).map((room) => room.sharing));
  if (kinds.has("private") && kinds.has("shared")) return copy.mixedRooms;
  if (kinds.has("shared")) return copy.titleSharedRoom;
  if (kinds.has("private")) return copy.titlePrivateRoom;
  return null;
}

/** A city's centre goes by the app's display name ("Sydney CBD"), any other suburb by its own. */
function suburbLabel(item: HousingFeedItem): string | null {
  const centre = MARKET_CITIES.find((city) => city.defaultSuburb.id === item.suburbId);
  return centre ? centre.defaultSuburb.name : item.suburbName;
}

function Count({ icon, children }: { icon: ListingIconName; children: string }) {
  return (
    <span className="rent-count">
      <ListingIcon name={icon} size={16} />
      {children}
    </span>
  );
}

export function HousingCard({
  item,
  href,
  copy,
  locale,
  timeZone,
}: {
  item: HousingFeedItem;
  href: string;
  copy: HousingCardCopy;
  locale: Locale;
  timeZone: string;
}) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const price = housingPrice(item);
  const share = item.kind === "rooms";
  const bills =
    share && remaining(item).length > 0 && remaining(item).every((room) => room.bills_included);
  const ago = postedAgo(item.createdAt, copy);
  const suburb = suburbLabel(item);
  const hasPhoto = item.photoCount > 0 && !photoFailed;
  const badge = moveIn(item, copy, locale, timeZone);

  return (
    <Link href={href} className="rent-card">
      <div className={hasPhoto ? "rent-photo" : "rent-photo empty"}>
        {hasPhoto ? (
          // The share route signs the private cover and redirects to it.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={housingCoverUrl(item.id)}
            alt=""
            loading="lazy"
            onError={() => setPhotoFailed(true)}
          />
        ) : (
          <span className="rent-no-photo">{copy.noPhotos}</span>
        )}
        <span className="rent-badge">
          <ListingIcon name="CalendarBlank" size={16} />
          {badge}
        </span>
      </div>
      <div className="rent-body">
        {price && (
          <p className="rent-price">
            <b>{price.single ?? price.couple}</b>
            <span className={share ? "rent-week muted" : "rent-week"}> {copy.perWeek}</span>
            {price.couple && (
              <span className="rent-week muted">
                {" · "}
                {price.single ? `${copy.couple} ${price.couple}` : copy.couple}
              </span>
            )}
          </p>
        )}
        {bills && <p className="rent-bills">{copy.billsIncluded}</p>}
        <p className="rent-meta">
          {share ? (
            roomType(item, copy) && <span className="rent-type">{roomType(item, copy)}</span>
          ) : (
            <span className="rent-counts">
              <Count icon="Bed">
                {item.bedrooms === 0 ? copy.studio : String(item.bedrooms ?? "–")}
              </Count>
              <Count icon="Bathtub">{String(item.bathrooms ?? "–")}</Count>
              <Count icon="Car">
                {item.carparks === 0 ? copy.summaryNoCar : String(item.carparks ?? "–")}
              </Count>
            </span>
          )}
          {suburb && <span className="rent-suburb">{suburb}</span>}
          {ago && <span className="rent-ago">{ago}</span>}
        </p>
      </div>
    </Link>
  );
}
