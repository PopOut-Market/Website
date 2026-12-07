export type HousingKind = "rooms" | "entire";

type RoomRent = {
  taken?: boolean;
  available_until?: string | null;
  rent_cents?: number | null;
  two_people_ok?: boolean;
  couple_rent_cents?: number | null;
};

/**
 * A rent is always shown as a fixed figure, never "$min – $max".
 *
 * Every state the app is open in requires a rental ad to state one fixed rent and
 * bans inviting higher offers, and NSW's guidance rules out ranges outright
 * (research of 2026-12-03 into each state's rental advertising rules; not legal
 * advice). A share with three rooms is three rents, and a room that two
 * people may take has two: the single rent and the couple's. So every surface lists
 * the figures one by one — homepage, /housing cards, the listing page — and labels
 * the couple's apart. The app's own cards still print a range (app-v2
 * housingCardPresentation.ts); the site no longer copies them on this point.
 */

/** Distinct whole-cent rents above zero, lowest first. */
export function fixedRents(values: readonly (number | null | undefined)[]): number[] {
  return [
    ...new Set(
      values.filter(
        (cents): cents is number =>
          typeof cents === "number" && Number.isSafeInteger(cents) && cents > 0,
      ),
    ),
  ].sort((a, b) => a - b);
}

/** "$320 · $350 · $400", then "…" past `limit`: a list of fixed rents, never a range. */
export function rentList(
  cents: readonly number[],
  format: (cents: number) => string,
  limit = 3,
): string {
  const shown = cents.slice(0, limit).map(format).join(" · ");
  return cents.length > limit ? `${shown} …` : shown;
}

/**
 * The weekly rents a listing is offering today, each one fixed: `single` for a
 * room or a whole place, `couple` for share rooms that two people may take. Null
 * when no available room has a rent.
 */
export function availableHousingRents(
  kind: HousingKind,
  rooms: readonly RoomRent[],
  today = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne" }).format(new Date()),
): { single: number[]; couple: number[] } | null {
  const open = rooms.filter(
    (room) => room && !room.taken && (!room.available_until || room.available_until >= today),
  );
  const single = fixedRents(open.map((room) => room.rent_cents));
  const couple =
    kind === "rooms"
      ? fixedRents(open.filter((room) => room.two_people_ok).map((room) => room.couple_rent_cents))
      : [];
  return single.length || couple.length ? { single, couple } : null;
}
