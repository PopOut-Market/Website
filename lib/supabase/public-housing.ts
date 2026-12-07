import { profilePhotoUrl } from "./profile-photo";
import { availableHousingRents, type HousingKind } from "@/lib/housing-rent";
import type { Locale } from "@/lib/site-i18n";
import {
  getSharePreviewSupabaseClient,
  isSharePreviewSupabaseConfigured,
} from "@/lib/supabase/share-preview-client";

import { isHousingId } from "@/lib/housing-id";
export { isHousingId } from "@/lib/housing-id";

export type PublicHousingListing = {
  kind: HousingKind;
  suburb: string;
  availability: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  coverPath: string | null;
  rent: ReturnType<typeof availableHousingRents>;
  description: string | null;
  descriptionLocale: string | undefined;
};

function count(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function cleanText(value: unknown): string | null {
  return typeof value === "string" ? value.trim() || null : null;
}

/** One room as the listing page shows it: the app's room fields, nothing more. */
export type PublicHousingRoom = {
  id: string;
  label: string | null;
  sharing: string | null;
  bathroom: string | null;
  furniture: string | null;
  gender: string | null;
  basis: string | null;
  rentCents: number | null;
  bondCents: number | null;
  coupleRentCents: number | null;
  coupleBondCents: number | null;
  twoPeopleOk: boolean;
  billsIncluded: boolean;
  parking: boolean;
  availableFrom: string | null;
  availableUntil: string | null;
  minimumStay: string | null;
  amenities: string[];
  customDetails: string[];
  taken: boolean;
};

/**
 * Everything the listing page (/housing/<id>) shows, projected field by field from
 * the app's own `get_housing_detail_v15` (granted to anon). Left out on purpose: the
 * building's address and coordinates, the lister's id and activity, residents, and
 * storage paths. Photos are only their order and the room they show; the browser
 * gets each image through /l/h-<id>/photo?i=<n>, which signs it on the server.
 */
export type PublicHousingDetail = {
  id: string;
  kind: HousingKind;
  suburbId: number | null;
  suburb: string;
  createdAt: string | null;
  editedAt: string | null;
  propertyType: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  carparks: number | null;
  expectedResidents: number | null;
  rules: { smokingOk: boolean | null; petsOk: boolean | null };
  rooms: PublicHousingRoom[];
  amenities: string[];
  customAmenities: string[];
  description: string | null;
  /** The lister's own words, when `description` is a translation for this reader. */
  originalDescription: string | null;
  descriptionLocale: string | undefined;
  photos: { index: number; spaceId: string | null }[];
  lister: {
    publicId: string | null;
    nickname: string;
    defaultAvatar: string | null;
    photoUrl: string | null;
    suburb: string | null;
    trustScore: number | null;
    hasRecord: boolean | null;
  } | null;
};

const DETAIL_RPCS = ["get_housing_detail_v15", "get_housing_detail_v14", "get_housing_detail_v13"];

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function cents(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export async function getPublicHousingDetail(
  id: string,
  locale: Locale,
): Promise<PublicHousingDetail | null> {
  if (!isHousingId(id)) return null;
  if (!isSharePreviewSupabaseConfigured()) throw new Error("Housing data is unavailable");

  const supabase = getSharePreviewSupabaseClient();
  const deadline = AbortSignal.timeout(4000);
  const enabled = await supabase.rpc("housing_enabled").abortSignal(deadline);
  if (enabled.error) throw new Error("Could not load housing availability");
  if (enabled.data !== true) return null;

  let data: Record<string, unknown> | null = null;
  for (const rpc of DETAIL_RPCS) {
    let result =
      rpc === "get_housing_detail_v15"
        ? await supabase.rpc(rpc, { p_id: id, p_include_public_id: true }).abortSignal(deadline)
        : await supabase.rpc(rpc, { p_id: id }).abortSignal(deadline);
    if (rpc === "get_housing_detail_v15" && result.error?.code === "PGRST202") {
      result = await supabase.rpc(rpc, { p_id: id }).abortSignal(deadline);
    }
    if (result.error?.code === "PGRST202") continue;
    if (result.error) throw new Error("Could not load housing listing");
    data = result.data as Record<string, unknown> | null;
    break;
  }
  if (!data || data.id !== id || (data.kind !== "rooms" && data.kind !== "entire")) return null;
  if (data.availability !== "available") return null;
  const suburb = cleanText(data.suburb_name);
  if (!suburb) return null;

  // The app shows free text (custom amenities and room details) in the reader's
  // language through these per-locale maps, keyed by the original text.
  const textTranslations = (
    data.custom_text_translations as Record<string, Record<string, string>> | null
  )?.[locale];
  const localize = (text: string) => textTranslations?.[text] ?? text;

  const translations = data.description_translations as Record<string, unknown> | null;
  const original = cleanText(data.description);
  const translated = cleanText(translations?.[locale]);
  const description = translated ?? original;

  const rules = (data.rules ?? {}) as Record<string, unknown>;
  const bool = (value: unknown) => (typeof value === "boolean" ? value : null);

  const lister = (data.lister ?? null) as Record<string, unknown> | null;
  const photoPath = cleanText(lister?.photo_path);

  return {
    id,
    kind: data.kind,
    suburbId: typeof data.suburb_id === "number" ? data.suburb_id : null,
    suburb,
    createdAt: cleanText(data.created_at),
    editedAt: cleanText(data.edited_at),
    propertyType: cleanText(data.property_type),
    bedrooms: count(data.bedrooms),
    bathrooms: count(data.bathrooms),
    carparks: count(data.carparks),
    expectedResidents: count(data.expected_residents),
    rules: {
      smokingOk: bool(rules.smoking_ok),
      petsOk: bool(rules.pets_ok) ?? bool(rules.pet_friendly),
    },
    rooms: (Array.isArray(data.rooms) ? data.rooms : []).map((raw) => {
      const room = raw as Record<string, unknown>;
      return {
        id: String(room.id ?? ""),
        label: cleanText(room.label),
        sharing: cleanText(room.sharing),
        bathroom: cleanText(room.bathroom),
        furniture: cleanText(room.furniture),
        gender: cleanText(room.gender),
        basis: cleanText(room.basis),
        rentCents: cents(room.rent_cents),
        bondCents: cents(room.bond_cents),
        coupleRentCents: cents(room.couple_rent_cents),
        coupleBondCents: cents(room.couple_bond_cents),
        twoPeopleOk: room.two_people_ok === true,
        billsIncluded: room.bills_included === true,
        parking: room.parking === true,
        availableFrom: cleanText(room.available_from),
        availableUntil: cleanText(room.available_until),
        minimumStay: cleanText(room.minimum_stay),
        amenities: strings(room.amenities),
        customDetails: strings(room.custom_details).map(localize),
        taken: room.taken === true,
      };
    }),
    amenities: strings(data.amenities),
    customAmenities: strings(data.custom_amenities).map(localize),
    description,
    originalDescription: translated && original && translated !== original ? original : null,
    descriptionLocale: translated ? locale : (cleanText(data.description_locale) ?? undefined),
    photos: (Array.isArray(data.photos) ? data.photos : []).slice(0, 10).map((raw, index) => ({
      index,
      spaceId: cleanText((raw as Record<string, unknown>).space_id),
    })),
    lister: lister
      ? {
          publicId: cleanText(lister.public_id),
          nickname: cleanText(lister.nickname) ?? "",
          defaultAvatar: cleanText(lister.avatar),
          photoUrl: profilePhotoUrl(supabase, photoPath),
          suburb: cleanText(lister.verified_suburb_name),
          trustScore: typeof lister.trust_score === "number" ? lister.trust_score : null,
          hasRecord: typeof lister.has_record === "boolean" ? lister.has_record : null,
        }
      : null,
  };
}

/**
 * The storage path of an available listing's n-th photo, for the photo route to sign.
 * Server only: a path never reaches the browser.
 */
export async function getPublicHousingPhotoPath(id: string, index: number): Promise<string | null> {
  if (!isHousingId(id) || !isSharePreviewSupabaseConfigured()) return null;
  const supabase = getSharePreviewSupabaseClient();
  const deadline = AbortSignal.timeout(3000);
  const enabled = await supabase.rpc("housing_enabled").abortSignal(deadline);
  if (enabled.error || enabled.data !== true) return null;
  const { data, error } = await supabase
    .rpc("get_housing_detail_v13", { p_id: id })
    .abortSignal(deadline);
  if (error || data?.id !== id || data.availability !== "available") return null;
  return cleanText(Array.isArray(data.photos) ? data.photos[index]?.path : null);
}

/** Both web entry points use the app's anonymous visibility gates, including the housing switch. */
export async function getPublicHousingListing(
  id: string,
  locale?: Locale,
): Promise<PublicHousingListing | null> {
  if (!isHousingId(id)) return null;
  if (!isSharePreviewSupabaseConfigured()) throw new Error("Housing data is unavailable");

  const supabase = getSharePreviewSupabaseClient();
  const deadline = AbortSignal.timeout(3000);
  const enabled = await supabase.rpc("housing_enabled").abortSignal(deadline);
  if (enabled.error) throw new Error("Could not load housing availability");
  if (enabled.data !== true) return null;

  const { data, error } = await supabase
    .rpc("get_housing_detail_v13", { p_id: id })
    .abortSignal(deadline);
  if (error) throw new Error("Could not load housing listing");
  if (data?.id !== id || (data.kind !== "rooms" && data.kind !== "entire")) return null;
  const suburb = cleanText(data.suburb_name);
  if (!suburb) return null;

  // Project public facts explicitly. Address, coordinates, profiles and storage paths
  // from the RPC must never be passed through to a client component or serialized as props.
  const translation = locale ? cleanText(data.description_translations?.[locale]) : null;
  return {
    kind: data.kind,
    suburb,
    availability: cleanText(data.availability),
    bedrooms: count(data.bedrooms),
    bathrooms: count(data.bathrooms),
    coverPath: cleanText(data.photos?.[0]?.path),
    rent: availableHousingRents(data.kind, Array.isArray(data.rooms) ? data.rooms : []),
    description: translation ?? cleanText(data.description),
    descriptionLocale: translation ? locale : (cleanText(data.description_locale) ?? undefined),
  };
}
