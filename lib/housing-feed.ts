import { housingPlanPreview, type HousingPlanPreview } from "./housing-plan-preview";
import type { HousingKind } from "@/lib/housing-rent";

/**
 * One rent listing as `get_ranked_housing_feed` returns it, reduced to what a card
 * shows. The RPC (granted to anon, the app's own feed) pages with a cursor: pass
 * `next_cursor` back as `p_cursor` for the page after; null means no more.
 */
export type HousingRoom = {
  id?: string;
  taken?: boolean;
  available_from?: string | null;
  available_until?: string | null;
  rent_cents?: number | null;
  two_people_ok?: boolean;
  couple_rent_cents?: number | null;
  /** Share listings: "private" or "shared". */
  sharing?: string | null;
  bills_included?: boolean;
};

export type HousingFeedItem = {
  id: string;
  kind: HousingKind;
  suburbId: number | null;
  suburbName: string | null;
  rooms: HousingRoom[];
  bedrooms: number | null;
  bathrooms: number | null;
  carparks: number | null;
  propertyType: string | null;
  availableRoomCount: number | null;
  photoCount: number;
  taken: boolean;
  plan: HousingPlanPreview | null;
  createdAt: string | null;
};

export type HousingCursor = Record<string, unknown> | null;

export type HousingFeedPage = { items: HousingFeedItem[]; next: HousingCursor };

function count(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

/** Project the public response into the fields needed to render a card. */
export function parseHousingFeed(data: unknown): HousingFeedPage {
  const page = (data ?? {}) as { items?: unknown; next_cursor?: unknown };
  const items: HousingFeedItem[] = [];
  for (const raw of Array.isArray(page.items) ? page.items : []) {
    if (!raw || typeof raw !== "object") continue;
    const row = raw as Record<string, unknown>;
    const kind = row.kind;
    if (typeof row.id !== "string" || (kind !== "rooms" && kind !== "entire")) continue;
    if (
      row.availability !== undefined &&
      row.availability !== "available" &&
      row.availability !== "taken"
    )
      continue;
    const rooms: HousingRoom[] = Array.isArray(row.rooms)
      ? row.rooms
          .filter((room) => room && typeof room === "object" && !Array.isArray(room))
          .map((room: HousingRoom) => ({
            id: room.id,
            taken: room.taken,
            available_from: room.available_from,
            available_until: room.available_until,
            rent_cents: room.rent_cents,
            two_people_ok: room.two_people_ok,
            couple_rent_cents: room.couple_rent_cents,
            sharing: room.sharing,
            bills_included: room.bills_included,
          }))
      : [];
    items.push({
      id: row.id,
      kind,
      suburbId: typeof row.suburb_id === "number" ? row.suburb_id : null,
      suburbName: typeof row.suburb_name === "string" ? row.suburb_name.trim() || null : null,
      rooms,
      bedrooms: count(row.bedrooms),
      bathrooms: count(row.bathrooms),
      carparks: count(row.carparks),
      propertyType: typeof row.property_type === "string" ? row.property_type : null,
      availableRoomCount: count(row.available_room_count),
      taken: row.availability === "taken",
      plan: row.layout_skipped === false ? housingPlanPreview(row.plan, kind, rooms) : null,
      photoCount: Array.isArray(row.photos) ? row.photos.length : 0,
      createdAt: typeof row.created_at === "string" ? row.created_at : null,
    });
  }
  const next =
    page.next_cursor && typeof page.next_cursor === "object"
      ? (page.next_cursor as Record<string, unknown>)
      : null;
  return { items, next };
}

/** A listing's cover, through the share route that signs the private photo. */
export function housingCoverUrl(id: string): string {
  return `/l/h-${encodeURIComponent(id)}/photo`;
}
