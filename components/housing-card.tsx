"use client";

import Link from "next/link";
import Image from "next/image";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ListingIcon, type ListingIconName } from "@/components/listing-icons";
import type { HousingCardCopy } from "@/lib/housing-card-copy";
import { housingCoverUrl, type HousingFeedItem, type HousingRoom } from "@/lib/housing-feed";
import { fixedRents, rentList } from "@/lib/housing-rent";
import { MARKET_CITIES } from "@/lib/market-cities";
import type { Locale } from "@/lib/site-i18n";
import "./housing-card.css";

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
  if (item.taken) return item.rooms;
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
  const kinds = new Set(item.rooms.map((room) => room.sharing));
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

function Count({ icon, label, value }: { icon: ListingIconName; label: string; value: string }) {
  return (
    <span className="rent-count">
      <ListingIcon name={icon} size={16} />
      <span className="sr-only">{label} </span>
      {value}
    </span>
  );
}

function HousingMeta({
  prefix,
  suburb,
  time,
}: {
  prefix: ReactNode;
  suburb: string | null;
  time: string | null;
}) {
  const row = useRef<HTMLDivElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const [showTime, setShowTime] = useState(false);
  useLayoutEffect(() => {
    const line = row.current,
      full = measure.current;
    if (!line || !full) return;
    let active = true;
    const update = () => {
      if (active)
        setShowTime(full.getBoundingClientRect().width <= line.getBoundingClientRect().width);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(line);
    observer.observe(full);
    void document.fonts.ready.then(update);
    document.fonts.addEventListener("loadingdone", update);
    return () => {
      active = false;
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", update);
    };
  }, []);
  const leading = prefix && <span className="rent-prefix">{prefix}</span>;
  const separator = (
    <span className="rent-divider" aria-hidden="true">
      {" "}
      ·{" "}
    </span>
  );
  const locality = suburb && (
    <>
      {leading && separator}
      <span className="rent-suburb">{suburb}</span>
    </>
  );
  const elapsed = time && (
    <>
      {(leading || suburb) && separator}
      <span className="rent-ago">{time}</span>
    </>
  );
  return (
    <div className="rent-meta" ref={row}>
      {leading}
      {locality}
      {showTime && elapsed}
      <span className="rent-measure" ref={measure} aria-hidden="true">
        {leading}
        {locality}
        {elapsed}
      </span>
    </div>
  );
}

export function HousingCard({
  item,
  href,
  copy,
  locale,
  timeZone,
  nofollow,
}: {
  item: HousingFeedItem;
  href: string;
  copy: HousingCardCopy;
  locale: Locale;
  timeZone: string;
  nofollow?: boolean;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const price = housingPrice(item);
  const share = item.kind === "rooms";
  const bills = item.rooms.length > 0 && item.rooms.every((room) => room.bills_included);
  const priceSuffix = [
    price && copy.perWeek,
    price?.couple && (price.single ? `${copy.couple} ${price.couple}` : copy.couple),
    bills && copy.billsIncluded,
  ]
    .filter(Boolean)
    .join(" · ");
  const hasPhoto = item.photoCount > 0 && failed !== item.id;
  const badge = item.taken ? copy.taken : moveIn(item, copy, locale, timeZone);
  const plan = item.plan;
  const planLabel =
    plan &&
    (share
      ? copy.sharePlan
          .replace("{offered}", String(plan.offeredRooms))
          .replace("{total}", String(plan.totalRooms))
      : copy.housePlan);
  const counts = [
    { icon: "Bed", label: copy.bedCount, count: item.bedrooms, zero: copy.studio },
    { icon: "Bathtub", label: copy.bathCount, count: item.bathrooms },
    { icon: "Car", label: copy.carCount, count: item.carparks || null },
  ] as const;
  const prefix = share
    ? roomType(item, copy)
    : counts.some((c) => c.count !== null) && (
        <span className="rent-counts">
          {counts.map(
            (c) =>
              c.count !== null && (
                <Count
                  key={c.icon}
                  icon={c.icon}
                  label={c.label}
                  value={c.count === 0 && "zero" in c ? c.zero : String(c.count)}
                />
              ),
          )}
        </span>
      );
  return (
    <Link
      href={href}
      rel={nofollow ? "nofollow" : undefined}
      className="rent-card"
      data-taken={item.taken || undefined}
    >
      <div className="rent-media">
        <div className={hasPhoto ? "rent-photo" : "rent-photo empty"}>
          {hasPhoto ? (
            // The share route signs the private cover and redirects to it.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="rent-cover"
              src={housingCoverUrl(item.id)}
              alt=""
              loading="lazy"
              onError={() => setFailed(item.id)}
            />
          ) : (
            <>
              <Image
                className="rent-illustration"
                src="/images/illustrations/housing-no-photos-grey-v2.webp"
                width={128}
                height={128}
                alt=""
              />
              <span className="rent-no-photo">{copy.noPhotos}</span>
            </>
          )}
          <span className="rent-badge">
            {!item.taken && <ListingIcon name="CalendarBlank" size={16} />}
            {badge}
          </span>
        </div>
        {plan && (
          <svg className="rent-plan" viewBox="0 0 76 76" aria-hidden="true">
            {plan.blocks.map((b, index) => (
              <rect
                key={index}
                x={b.x}
                y={b.y}
                width={b.width}
                height={b.height}
                rx={3}
                fill={b.offered ? "#FFA333" : "#E6E6E6"}
              />
            ))}
          </svg>
        )}
      </div>
      <div className="rent-body">
        {(price || bills) && (
          <p
            className={share ? "rent-price share" : "rent-price"}
            title={[price?.single ?? price?.couple, priceSuffix].filter(Boolean).join(" ")}
          >
            {price && <b>{price.single ?? price.couple}</b>} {priceSuffix}
          </p>
        )}
        <HousingMeta
          prefix={prefix}
          suburb={suburbLabel(item)}
          time={postedAgo(item.createdAt, copy)}
        />
        {planLabel && <span className="sr-only">{planLabel}</span>}
      </div>
    </Link>
  );
}
