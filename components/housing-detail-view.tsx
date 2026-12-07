"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { HomeTrustChip } from "@/components/home-trust-chip";
import { ListingIcon, type ListingIconName } from "@/components/listing-icons";
import { ListingAppButton } from "@/components/listing-qr-dialog";
import { Card, CardHeading, Hero } from "@/components/market-listing-view";
import { SuburbBoundaryMap } from "@/components/suburb-boundary-map";
import { useSiteShell } from "@/components/site-chrome-context";
import { housingDetailCopy, type HousingDetailCopy } from "@/lib/housing-detail-copy";
import { fixedRents, rentList } from "@/lib/housing-rent";
import { listingDetailCopy, type ListingDetailCopy } from "@/lib/listing-detail-copy";
import type { Locale } from "@/lib/site-i18n";
import type { PublicHousingDetail, PublicHousingRoom } from "@/lib/supabase/public-housing";
import "./market-listing.css";
import "./housing-detail.css";

/**
 * The housing listing page (/housing/<id>), drawn after the app's HousingDetailScreen
 * (app-v2 src/features/housing): photos with the room each one shows, the lister,
 * a summary (rent, bond, suburb and age, the home's facts, house rules), the rooms
 * of a share or the move-in window of a whole place, the lister's description,
 * what the home has, and the suburb on a map. The bar's button opens the listing in
 * the app on a phone and shows its QR code on a computer. Left out: the floor plan,
 * which the app also hides whenever a listing has none.
 */

const SHARE_LINK_BASE = "https://www.popoutmarket.com.au/l/";
const DEFAULT_AVATARS = new Set(["cockatoo", "kangaroo", "koala", "quokka", "wombat"]);
const TIME_ZONE = "Australia/Melbourne";

// The app's amenity groups (src/features/housing/model: types.ts, sharedFurniture.ts,
// furniture.ts, appliances.ts, homeFeatures.ts).
const BUILDING = [
  "gym",
  "swimmingPool",
  "bbq",
  "tennisCourt",
  "lounge",
  "theatre",
  "sauna",
  "yogaRoom",
];
const SHARED_AMENITIES = ["sofaTv", "washer", "dryer", "dishwasher", "balcony", "netflix"];
const SHARED_PRESETS = [
  "sofa",
  "tv",
  "fridge",
  "washer",
  "dryer",
  "dishwasher",
  "microwave",
  "balcony",
];
const RENT_FURNITURE = [
  "bed",
  "sofa",
  "dining table",
  "coffee table",
  "tv unit",
  "desk",
  "chest of drawers",
];
const SHARE_FURNITURE = ["desk chair", "bedside table"];
const APPLIANCES = ["microwave", "tv", "fridge", "dryer", "washing machine", "dishwasher"];
const FEATURES = [
  "built-in wardrobe",
  "air conditioning",
  "heating",
  "kitchen island",
  "balcony",
  "on-street parking",
  "off-street parking",
];
const FURNITURE_AMENITIES = ["queenBed", "singleBed", "twoSingleBeds", "desk", "sofaTv"];
const APPLIANCE_AMENITIES = ["washer", "dryer", "dishwasher", "netflix", "disney"];
/** Preset text that names one of the app's amenities. */
const PRESET_AMENITY: Record<string, string> = {
  desk: "desk",
  dryer: "dryer",
  washer: "washer",
  "washing machine": "washer",
  dishwasher: "dishwasher",
  "air conditioning": "airConditioning",
  balcony: "balcony",
  "on-street parking": "onStreetParking",
};

type Fact = { icon: ListingIconName; label: string; negative?: boolean; full?: boolean };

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

function dollars(cents: number): string {
  const whole = cents % 100 === 0;
  return `$${(cents / 100).toLocaleString("en-AU", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}

const key = (value: string) => value.trim().toLowerCase();
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date());

function shortDate(iso: string, locale: Locale, withYear = false) {
  return new Intl.DateTimeFormat(NUMBER_LOCALE[locale], {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));
}

/** The app's relative time, as on the secondhand page. */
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

function roomName(room: PublicHousingRoom, index: number, copy: HousingDetailCopy) {
  return room.label ?? copy.roomNumber.replace("{number}", String(index + 1));
}

/** A free-text detail in the reader's language: an amenity, a preset, or the text itself. */
function textLabel(value: string, copy: HousingDetailCopy) {
  const amenity = PRESET_AMENITY[key(value)];
  return (amenity && copy.amenities[amenity]) || copy.presets[key(value)] || value.trim();
}

function unique(facts: Fact[]): Fact[] {
  return [...new Map(facts.map((fact) => [fact.label.toLocaleLowerCase(), fact])).values()];
}

function FactIcon({ fact }: { fact: Fact }) {
  return (
    <span className="hd-fact-icon">
      <ListingIcon name={fact.icon} size={20} />
      {fact.negative && !fact.icon.endsWith("Slash") && (
        <svg aria-hidden="true" viewBox="0 0 256 256" className="hd-slash">
          <line
            x1="48"
            y1="40"
            x2="208"
            y2="216"
            stroke="currentColor"
            strokeWidth="16"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}

function Facts({ facts }: { facts: Fact[] }) {
  if (!facts.length) return null;
  return (
    <ul className="hd-facts">
      {facts.map((fact) => (
        <li key={fact.label} className={fact.full ? "hd-fact full" : "hd-fact"}>
          <FactIcon fact={fact} />
          {fact.label}
        </li>
      ))}
    </ul>
  );
}

function Group({
  title,
  children,
  divided = true,
}: {
  title?: string;
  children: ReactNode;
  divided?: boolean;
}) {
  return (
    <div className={divided ? "hd-group divided" : "hd-group"}>
      {title && <h3 className="hd-group-title">{title}</h3>}
      {children}
    </div>
  );
}

function TakenPill({ copy }: { copy: HousingDetailCopy }) {
  return <span className="hd-taken">{copy.taken}</span>;
}

function Availability({
  room,
  copy,
  locale,
}: {
  room: PublicHousingRoom;
  copy: HousingDetailCopy;
  locale: Locale;
}) {
  const from = room.availableFrom;
  const start = !from || from.slice(0, 10) <= today() ? copy.now : shortDate(from, locale);
  const end = room.availableUntil ? shortDate(room.availableUntil, locale, true) : copy.noEndDate;
  const stays: Record<string, string> = {
    twoWeeks: copy.stayTwoWeeks,
    oneMonth: copy.stayOneMonth,
    twoMonths: copy.stayTwoMonths,
    threeMonths: copy.stayThreeMonths,
    sixMonths: copy.staySixMonths,
  };
  const stay = room.minimumStay ? stays[room.minimumStay] : null;
  return (
    <div className="hd-availability">
      <p className="hd-meta hd-availability-ends">
        <span>{start}</span>
        <span>{end}</span>
      </p>
      <div className={room.availableUntil ? "hd-timeline ends" : "hd-timeline"}>
        <span className="hd-timeline-dot" />
        <span className="hd-timeline-track" />
        {room.availableUntil && <span className="hd-timeline-ring" />}
      </div>
      {stay && <p className="hd-meta">{copy.minimumStay.replace("{stay}", stay)}</p>}
    </div>
  );
}

function roomFacts(room: PublicHousingRoom, copy: HousingDetailCopy): Fact[] {
  const facts: Fact[] = [];
  if (room.sharing === "private" || room.sharing === "shared")
    facts.push({
      icon: "Door",
      label: room.sharing === "private" ? copy.privateRoom : copy.sharedRoom,
    });
  if (room.bathroom === "ensuite") facts.push({ icon: "Bathtub", label: copy.ensuite });
  else if (room.bathroom === "private")
    facts.push({ icon: "Bathtub", label: copy.privateBathroom });
  else if (room.bathroom === "shared") facts.push({ icon: "Bathtub", label: copy.sharedBathroom });
  if (room.furniture === "furnished") facts.push({ icon: "Armchair", label: copy.furnished });
  else if (room.furniture === "half" || room.furniture === "partial")
    facts.push({ icon: "Armchair", label: copy.partFurnished });
  else if (room.furniture === "unfurnished")
    facts.push({ icon: "Armchair", label: copy.unfurnished, negative: true });
  if (room.gender === "women" || room.gender === "female")
    facts.push({ icon: "GenderFemale", label: copy.womenOnly });
  else if (room.gender === "men" || room.gender === "male")
    facts.push({ icon: "GenderMale", label: copy.menOnly });
  else if (room.gender) facts.push({ icon: "Person", label: copy.anyGender });
  facts.push(
    room.twoPeopleOk
      ? { icon: "Users", label: copy.couplesOk }
      : { icon: "Users", label: copy.noCouples, negative: true },
  );
  facts.push(
    room.billsIncluded
      ? { icon: "Lightning", label: copy.billsIncluded }
      : { icon: "LightningSlash", label: copy.billsNotIncluded, negative: true },
  );
  if (room.parking) facts.push({ icon: "Car", label: copy.parkingIncluded });
  return facts;
}

function RoomPanel({
  room,
  index,
  detail,
  copy,
  locale,
  collapsible,
}: {
  room: PublicHousingRoom;
  index: number;
  detail: PublicHousingDetail;
  copy: HousingDetailCopy;
  locale: Locale;
  collapsible: boolean;
}) {
  const [open, setOpen] = useState(!collapsible);
  const name = roomName(room, index, copy);
  const suffix = room.basis === "person" ? copy.weekPerPerson : copy.perWeek;
  const photos = detail.photos.filter((photo) => photo.spaceId === room.id);
  const inRoom = unique([
    ...room.amenities
      .filter((a) => !SHARED_AMENITIES.includes(a) && !BUILDING.includes(a))
      .map((a): Fact => ({ icon: "Star", label: copy.amenities[a] ?? a })),
    ...room.customDetails
      .filter((value) => SHARE_FURNITURE.includes(key(value)))
      .map((value): Fact => ({ icon: "Star", label: textLabel(value, copy) })),
  ]);
  const more = unique(
    room.customDetails
      .filter(
        (value) =>
          value.trim() &&
          !SHARED_PRESETS.includes(key(value)) &&
          !SHARE_FURNITURE.includes(key(value)),
      )
      .map((value): Fact => ({ icon: "Star", label: textLabel(value, copy) })),
  );
  const from = room.availableFrom;
  const moveIn = room.taken
    ? copy.taken
    : !from || from.slice(0, 10) <= today()
      ? copy.availableNow
      : copy.fromDate.replace("{date}", shortDate(from, locale));
  const limits = [
    room.gender === "women" || room.gender === "female" ? copy.womenOnly : null,
    room.gender === "men" || room.gender === "male" ? copy.menOnly : null,
    room.twoPeopleOk ? null : copy.noCouples,
  ].filter(Boolean);

  if (!open) {
    return (
      <button
        type="button"
        className="hd-room collapsed"
        aria-expanded={false}
        onClick={() => setOpen(true)}
      >
        <span className="hd-room-line">
          <b className="hd-room-name">{name}</b>
          {room.taken ? (
            <TakenPill copy={copy} />
          ) : (
            room.rentCents !== null && (
              <span className="hd-room-price">
                <b>{dollars(room.rentCents)}</b>
                <span className="hd-meta"> {suffix}</span>
              </span>
            )
          )}
          <span className="hd-caret">
            <ListingIcon name="CaretDown" size={20} />
          </span>
        </span>
        <span className="hd-meta">{[moveIn, ...limits].join(" · ")}</span>
      </button>
    );
  }

  return (
    <div className="hd-room">
      <div className="hd-room-line">
        <b className="hd-room-name">{name}</b>
        {room.taken && <TakenPill copy={copy} />}
        {collapsible && (
          <button
            type="button"
            className="hd-caret open"
            aria-expanded
            onClick={() => setOpen(false)}
            aria-label={name}
          >
            <ListingIcon name="CaretDown" size={20} />
          </button>
        )}
      </div>
      <div className="hd-prices">
        {room.rentCents !== null && (
          <p className="hd-price">
            <b>{dollars(room.rentCents)}</b>
            <span className="hd-meta"> {suffix}</span>
          </p>
        )}
        <p className="hd-meta">
          {room.bondCents ? copy.bond.replace("{price}", dollars(room.bondCents)) : copy.noBond}
        </p>
        {room.twoPeopleOk && room.coupleRentCents !== null && (
          <div className="hd-couple">
            <p className="hd-price">
              <b>{dollars(room.coupleRentCents)}</b>
              <span className="hd-meta"> {copy.weekPerCouple}</span>
            </p>
            {room.coupleBondCents ? (
              <p className="hd-meta">
                {copy.coupleBond.replace("{price}", dollars(room.coupleBondCents))}
              </p>
            ) : null}
          </div>
        )}
      </div>
      {photos.length > 0 && (
        <div className="hd-room-photos">
          {photos.map((photo) => (
            <span key={photo.index} className="hd-room-photo">
              {/* Signed per request by the photo route; the optimizer cannot follow it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/l/h-${detail.id}/photo?i=${photo.index}`} alt="" loading="lazy" />
            </span>
          ))}
        </div>
      )}
      <Group title={copy.aboutRoom} divided={false}>
        <Facts facts={roomFacts(room, copy)} />
      </Group>
      {!room.taken && (
        <Group title={copy.availability}>
          <Availability room={room} copy={copy} locale={locale} />
        </Group>
      )}
      {inRoom.length > 0 && (
        <Group title={copy.inRoom}>
          <Facts facts={inRoom} />
        </Group>
      )}
      {more.length > 0 && (
        <Group title={copy.moreDetails}>
          <Facts facts={more} />
        </Group>
      )}
    </div>
  );
}

/** "About the home": the app's groups for a share and for a whole place. */
function homeGroups(
  detail: PublicHousingDetail,
  copy: HousingDetailCopy,
): { title: string; facts: Fact[] }[] {
  const amenity = (a: string): Fact => ({ icon: "Star", label: copy.amenities[a] ?? a });
  const text = (value: string): Fact => ({ icon: "Star", label: textLabel(value, copy) });
  const carparks: Fact[] =
    detail.carparks && detail.carparks > 0
      ? [
          {
            icon: "Car",
            label: (detail.carparks === 1 ? copy.carparkOne : copy.carparkOther).replace(
              "{count}",
              String(detail.carparks),
            ),
          },
        ]
      : [];

  if (detail.kind === "rooms") {
    const open = detail.rooms.filter((room) => !room.taken);
    const rooms = open.length ? open : detail.rooms;
    const shared = unique([
      ...detail.amenities.filter((a) => !BUILDING.includes(a)).map(amenity),
      ...rooms.flatMap((room) => [
        ...room.amenities.filter((a) => SHARED_AMENITIES.includes(a)).map(amenity),
        ...room.customDetails.filter((value) => SHARED_PRESETS.includes(key(value))).map(text),
      ]),
    ]);
    const building = unique([
      ...detail.amenities.filter((a) => BUILDING.includes(a)).map(amenity),
      ...carparks,
      ...detail.customAmenities.filter((value) => value.trim()).map(text),
    ]);
    return [
      { title: copy.sharedWithHousemates, facts: shared },
      { title: copy.inBuilding, facts: building },
    ].filter((group) => group.facts.length);
  }

  const amenities = [...detail.amenities, ...detail.rooms.flatMap((room) => room.amenities)];
  const custom = detail.rooms.flatMap((room) => room.customDetails).filter((value) => value.trim());
  const building = unique([
    ...amenities.filter((a) => BUILDING.includes(a)).map(amenity),
    ...detail.customAmenities.filter((value) => value.trim()).map(text),
  ]);
  const inBuilding = new Set(building.map((fact) => fact.label.toLocaleLowerCase()));
  const group = (typed: string[], presets: string[]) =>
    unique([
      ...amenities.filter((a) => typed.includes(a)).map(amenity),
      ...custom.filter((value) => presets.includes(key(value))).map(text),
    ]).filter((fact) => !inBuilding.has(fact.label.toLocaleLowerCase()));
  const homeAmenities = amenities.filter(
    (a) =>
      !BUILDING.includes(a) && !FURNITURE_AMENITIES.includes(a) && !APPLIANCE_AMENITIES.includes(a),
  );
  const state = detail.rooms[0]?.furniture ?? null;
  const saved = group(FURNITURE_AMENITIES, RENT_FURNITURE);
  const furniture = state === "unfurnished" ? [] : [...saved];
  if (state && (state !== "furnished" || !furniture.length)) {
    const label =
      state === "unfurnished"
        ? copy.unfurnished
        : state === "furnished"
          ? copy.furnished
          : copy.partFurnished;
    furniture.unshift({ icon: "Armchair", label, negative: state === "unfurnished" });
  }
  const known = [...RENT_FURNITURE, ...APPLIANCES, ...FEATURES];
  const unclassified = unique([
    ...(state === "unfurnished" ? saved : []),
    ...custom.filter((value) => !known.includes(key(value))).map(text),
  ]).filter((fact) => !inBuilding.has(fact.label.toLocaleLowerCase()));
  return [
    { title: copy.furnitureIncluded, facts: furniture },
    { title: copy.homeAppliances, facts: group(APPLIANCE_AMENITIES, APPLIANCES) },
    {
      title: copy.homeFeatures,
      facts: unique([
        ...homeAmenities.map(amenity),
        ...custom.filter((value) => FEATURES.includes(key(value))).map(text),
      ]).filter((fact) => !inBuilding.has(fact.label.toLocaleLowerCase())),
    },
    { title: copy.inHome, facts: unclassified },
    { title: copy.inBuilding, facts: building },
  ].filter((entry) => entry.facts.length);
}

function ListerCard({
  lister,
  copy,
}: {
  lister: NonNullable<PublicHousingDetail["lister"]>;
  copy: ListingDetailCopy;
}) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const animal =
    lister.defaultAvatar && DEFAULT_AVATARS.has(lister.defaultAvatar)
      ? `/images/avatars/${lister.defaultAvatar}.webp`
      : null;
  const avatar = lister.photoUrl && !photoFailed ? lister.photoUrl : animal;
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
        <b>{lister.nickname}</b>
        {lister.suburb && <span>{lister.suburb}</span>}
      </span>
      {lister.hasRecord === false ? (
        <HomeTrustChip score={300} newUserLabel={copy.newUser} />
      ) : (
        lister.trustScore !== null && <HomeTrustChip score={lister.trustScore} />
      )}
    </Card>
  );
}

export function HousingDetailView({
  detail,
  backHref,
}: {
  detail: PublicHousingDetail;
  backHref: string;
}) {
  const router = useRouter();
  const { locale, t } = useSiteShell();
  const copy = housingDetailCopy[locale];
  const listing = listingDetailCopy[locale];
  const [ago, setAgo] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [copied, setCopied] = useState(false);
  const token = `h-${detail.id}`;

  useEffect(() => setAgo(timeAgo(detail.createdAt, listing)), [detail.createdAt, listing]);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const open = detail.rooms.filter((room) => !room.taken);
  const share = detail.kind === "rooms";
  const allTaken = open.length === 0;

  // One price line per basis (room, person), over the rooms still on offer. Each
  // rent is listed as its own fixed figure, never as a range (lib/housing-rent.ts);
  // the room panels below carry each room's rent and its couple's rent.
  const bases = [...new Set(open.map((room) => (room.basis === "person" ? "person" : "room")))];
  const priceLines = bases
    .map((basis) => {
      const rents = fixedRents(
        open
          .filter((room) => (room.basis === "person" ? "person" : "room") === basis)
          .map((room) => room.rentCents),
      );
      return rents.length
        ? {
            price: rentList(rents, dollars, 4),
            suffix: basis === "person" ? copy.weekPerPerson : copy.perWeek,
          }
        : null;
    })
    .filter((line): line is { price: string; suffix: string } => line !== null);

  const property: Fact | null =
    !share && detail.propertyType
      ? {
          icon: detail.propertyType === "apartment" ? "Buildings" : "House",
          label:
            {
              apartment: copy.apartment,
              house: copy.house,
              townhouse: copy.townhouse,
              granny_flat: copy.grannyFlat,
              grannyFlat: copy.grannyFlat,
            }[detail.propertyType] ?? detail.propertyType,
        }
      : null;
  const summaryFacts: Fact[] = [
    ...(property ? [property] : []),
    ...(detail.bedrooms !== null
      ? [
          {
            icon: "Bed" as const,
            label:
              !share && detail.bedrooms === 0
                ? copy.studio
                : copy.bedCount.replace("{count}", String(detail.bedrooms)),
          },
        ]
      : []),
    ...(detail.bathrooms !== null
      ? [
          {
            icon: "Bathtub" as const,
            label: copy.bathCount.replace("{count}", String(detail.bathrooms)),
          },
        ]
      : []),
    ...(!share && detail.carparks !== null
      ? [
          {
            icon: "Car" as const,
            label:
              detail.carparks === 0
                ? copy.noCarpark
                : (detail.carparks === 1 ? copy.carparkOne : copy.carparkOther).replace(
                    "{count}",
                    String(detail.carparks),
                  ),
          },
        ]
      : []),
    ...(share && detail.expectedResidents
      ? [
          {
            icon: "Users" as const,
            full: true,
            label: copy.peopleTotal.replace(
              "{people}",
              detail.expectedResidents === 1
                ? copy.personOne.replace("{count}", "1")
                : copy.peopleOther.replace("{count}", String(detail.expectedResidents)),
            ),
          },
        ]
      : []),
  ];
  const rules: Fact[] = [
    ...(share && detail.rules.smokingOk !== null
      ? [
          detail.rules.smokingOk
            ? { icon: "Cigarette" as const, label: copy.smokingAllowed }
            : { icon: "CigaretteSlash" as const, label: copy.noSmoking, negative: true },
        ]
      : []),
    ...(detail.rules.petsOk !== null
      ? [
          detail.rules.petsOk
            ? { icon: "PawPrint" as const, label: copy.petsAllowed }
            : { icon: "PawPrint" as const, label: copy.noPets, negative: true },
        ]
      : []),
  ];

  const description =
    showOriginal && detail.originalDescription ? detail.originalDescription : detail.description;
  const groups = homeGroups(detail, copy);
  const badges = detail.photos.map((photo) => {
    const index = detail.rooms.findIndex((room) => room.id === photo.spaceId);
    return index >= 0 ? roomName(detail.rooms[index]!, index, copy) : null;
  });
  const title = `${share ? t.housing.rooms : t.housing.entire} · ${detail.suburb}`;

  const goBack = () => {
    const fromHere = document.referrer.startsWith(window.location.origin);
    if (fromHere && window.history.length > 1) router.back();
    else router.push(backHref);
  };
  const shareLink = async () => {
    const url = SHARE_LINK_BASE + token;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* dismissed */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(listing.share, url);
    }
  };

  return (
    <div className="listing">
      <div className="listing-inner">
        <div className="listing-media">
          {detail.photos.length > 0 ? (
            <Hero
              photos={detail.photos.map((photo) => `/l/${token}/photo?i=${photo.index}`)}
              title={title}
              onBack={goBack}
              share={shareLink}
              shareLabel={listing.share}
              backLabel={listing.back}
              unoptimized
              badges={badges}
            />
          ) : (
            <div className="listing-hero hd-no-photos">
              <span className="hd-meta">{copy.noPhotos}</span>
            </div>
          )}
        </div>

        <div className="listing-body">
          <div className="listing-cards">
            {detail.lister && <ListerCard lister={detail.lister} copy={listing} />}

            <Card className="hd-summary">
              <div className="hd-prices">
                {allTaken ? (
                  <TakenPill copy={copy} />
                ) : (
                  priceLines.map((line) => (
                    <p key={line.suffix} className="hd-price">
                      <b>{line.price}</b>
                      <span className="hd-meta"> {line.suffix}</span>
                    </p>
                  ))
                )}
                {!share && detail.rooms[0] && (
                  <p className="hd-meta">
                    {detail.rooms[0].bondCents
                      ? copy.bond.replace("{price}", dollars(detail.rooms[0].bondCents))
                      : copy.noBond}
                  </p>
                )}
              </div>
              <p className="hd-meta hd-where">
                <ListingIcon name="MapPin" size={16} />
                {[detail.suburb, ago, detail.editedAt ? copy.edited : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <Facts facts={summaryFacts} />
              {share && rules.length > 0 && (
                <Group title={copy.houseRules}>
                  <Facts facts={rules} />
                </Group>
              )}
            </Card>

            {share ? (
              <Card className="hd-rooms">
                <CardHeading icon="Bed">{copy.rooms}</CardHeading>
                {detail.rooms.map((room, index) => (
                  <RoomPanel
                    key={room.id || index}
                    room={room}
                    index={index}
                    detail={detail}
                    copy={copy}
                    locale={locale}
                    collapsible={detail.rooms.length > 1}
                  />
                ))}
              </Card>
            ) : (
              detail.rooms[0] && (
                <Card>
                  <CardHeading icon="CalendarBlank">{copy.availability}</CardHeading>
                  {detail.rooms[0].taken ? (
                    <TakenPill copy={copy} />
                  ) : (
                    <Availability room={detail.rooms[0]} copy={copy} locale={locale} />
                  )}
                </Card>
              )
            )}

            {description && (
              <Card>
                <CardHeading icon="TextAlignLeft">{copy.fromLister}</CardHeading>
                <p
                  className="listing-description"
                  lang={showOriginal ? undefined : detail.descriptionLocale}
                >
                  {description}
                </p>
                {detail.originalDescription && (
                  <button
                    type="button"
                    className="listing-translate hd-translate"
                    onClick={() => setShowOriginal((v) => !v)}
                  >
                    {listing.translated} ·{" "}
                    <b>{showOriginal ? listing.seeTranslation : listing.seeOriginal}</b>
                  </button>
                )}
              </Card>
            )}

            {(groups.length > 0 || (!share && rules.length > 0)) && (
              <Card>
                <CardHeading icon="House">{copy.aboutHome}</CardHeading>
                {groups.map((group, index) => (
                  <Group key={group.title} title={group.title} divided={index > 0}>
                    <Facts facts={group.facts} />
                  </Group>
                ))}
                {!share && rules.length > 0 && (
                  <Group title={copy.houseRules} divided={groups.length > 0}>
                    <Facts facts={rules} />
                  </Group>
                )}
              </Card>
            )}

            <Card>
              <CardHeading icon="MapPin">{copy.location}</CardHeading>
              <p className="listing-meetup-line">{detail.suburb}</p>
              {detail.suburbId ? (
                <div className="listing-map">
                  <SuburbBoundaryMap
                    suburbId={detail.suburbId}
                    variant="app"
                    title={detail.suburb}
                    className="listing-map-canvas"
                  />
                </div>
              ) : null}
            </Card>
          </div>

          {/* Phone: the listing in the app, or the store. Computer: its QR code. */}
          <div className="listing-bar">
            <ListingAppButton token={token} className="listing-heart" label={t.housing.openInApp}>
              <ListingIcon name="Heart" size={24} />
            </ListingAppButton>
            <ListingAppButton token={token} className="listing-download" chat>
              {listing.startChat}
            </ListingAppButton>
          </div>
        </div>
      </div>
      <p className="listing-toast" role="status" aria-live="polite">
        {copied ? listing.copied : ""}
      </p>
    </div>
  );
}
