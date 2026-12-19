import type { SupabaseClient } from "@supabase/supabase-js";

export const housingReasons = {
  scam_fraud: "Scam or fraud",
  fake_or_misleading: "Misleading or fake listing",
  already_taken: "Already taken but still listed",
  unsafe_or_illegal_housing: "Unsafe or illegal housing",
  discriminatory_or_offensive: "Discriminatory or offensive content",
  spam: "Spam",
  other: "Other",
} as const;

export type HousingReason = keyof typeof housingReasons;
export const ownerReasonCopy: Record<HousingReason, string> = {
  scam_fraud:
    "We hid your listing because the offer or payment request raised concerns about fraud.",
  fake_or_misleading:
    "We hid your listing because the photos or description may misrepresent the property.",
  already_taken:
    "We hid your listing because the advertised accommodation appears to have been taken.",
  unsafe_or_illegal_housing:
    "We hid your listing because the accommodation may be unsafe or may breach housing rules.",
  discriminatory_or_offensive:
    "We hid your listing because its wording may discriminate against or offend people looking for housing.",
  spam: "We hid your listing because it appears to be repeated or unsolicited advertising.",
  other: "We hid your listing after reviewing it against our housing guidelines.",
};
export const housingReasonLabel = (code: string) => housingReasons[code as HousingReason] ?? code;
export const unavailable = "Housing moderation is not available in this environment yet";
export const uuidPattern = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
export type Summary = { housing_listing_id: string; kind: string; suburb: string | null };
export type SearchRow = Summary & {
  owner_display_name: string | null;
  availability: string;
  is_restricted: boolean;
  reason_code?: string;
};
export type Restriction = {
  restriction_id: number;
  reason_code: string;
  internal_note: string | null;
  restricted_at: string;
};
export type RestrictedRow = Summary &
  Restriction & { owner_display_name: string | null; appeal_status: string | null };
type Room = {
  id?: string;
  label?: string;
  rent_cents?: number;
  bond_cents?: number;
  couple_rent_cents?: number;
  couple_bond_cents?: number;
  basis?: string;
  bills_included?: boolean;
};
export type Evidence = Summary & {
  description?: string;
  photo_paths: string[];
  room_prices: Room[];
  owner_id: string;
  edited_at?: string;
};
export type Listing = Evidence & {
  availability: string;
  available_room_count: number;
  room_count: number;
  owner_display_name?: string;
  created_at: string;
  restriction: Restriction | null;
};
export type Snapshot = Evidence & { edited_since_report: boolean };
export function housingTitle(row: Summary) {
  const kind = { rooms: "Room", entire: "Whole place" }[row.kind];
  return kind
    ? kind + " · " + (row.suburb || row.housing_listing_id)
    : "Housing listing · " + row.housing_listing_id;
}
export function reportTarget(
  postId: number | null,
  housingId: string | null,
  titles: Map<number, string>,
  labels: Map<string, string>,
) {
  if (housingId) return labels.get(housingId) ?? "Housing listing · " + housingId;
  return postId === null ? "Listing unavailable" : (titles.get(postId) ?? "Post #" + postId);
}
export const moderationHref = (id: string) =>
  "/admin-super/dashboard/moderation?domain=housing&id=" + encodeURIComponent(id);
export function housingError(error: { code?: string; message: string }) {
  return ["PGRST202", "42883"].includes(error.code ?? "") ? unavailable : error.message;
}
export const pageSize = 50;
export function housingApi(sb: SupabaseClient) {
  async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
    const { data, error } = await sb.rpc(name, args);
    if (error) throw new Error(housingError(error));
    return data as T;
  }
  return {
    listing: (id: string) =>
      rpc<Listing | null>("admin_get_housing_listing_for_moderation", { p_listing_id: id }),
    snapshot: (id: string) =>
      rpc<Snapshot | null>("admin_get_housing_report_snapshot", { p_report_id: id }),
    restrict: (id: string, reason: HousingReason, note: string) =>
      rpc<{ changed: boolean }>("admin_restrict_housing_listing", {
        p_listing_id: id,
        p_reason_code: reason,
        p_note: note.trim() || null,
      }),
    reinstate: (id: string) =>
      rpc<{ changed: boolean }>("admin_reinstate_housing_listing", { p_listing_id: id }),
    restricted: (offset: number) =>
      rpc<RestrictedRow[]>("admin_list_housing_restrictions", {
        p_limit: pageSize,
        p_offset: offset,
      }),
    search: (query: string, mode: "owner" | "suburb", offset: number) =>
      rpc<SearchRow[]>("admin_search_housing_listings", {
        p_query: query,
        p_mode: mode,
        p_limit: pageSize,
        p_offset: offset,
      }),
    resolve: (id: number, uphold: boolean) =>
      sb.rpc("admin_resolve_housing_appeal", { p_appeal_id: id, p_uphold: uphold }),
  };
}
