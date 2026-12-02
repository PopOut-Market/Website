export type HousingKind = "rooms" | "entire";

type RoomRent = {
  taken?: boolean;
  available_until?: string | null;
  rent_cents?: number | null;
  two_people_ok?: boolean;
  couple_rent_cents?: number | null;
};

/** The homepage and a listing's detail page quote the same available weekly rents. */
export function availableHousingRentRange(
  kind: HousingKind,
  rooms: readonly RoomRent[],
  today = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Melbourne" }).format(new Date()),
): { min: number; max: number } | null {
  const rents = rooms
    .filter(
      (room) => room && !room.taken && (!room.available_until || room.available_until >= today),
    )
    .flatMap((room) =>
      kind === "rooms" && room.two_people_ok
        ? [room.rent_cents, room.couple_rent_cents]
        : [room.rent_cents],
    )
    .filter(
      (cents): cents is number =>
        typeof cents === "number" && Number.isSafeInteger(cents) && cents > 0,
    );
  return rents.length ? { min: Math.min(...rents), max: Math.max(...rents) } : null;
}
