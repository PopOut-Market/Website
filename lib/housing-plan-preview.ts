import type { HousingKind } from "./housing-rent";
import type { HousingRoom } from "./housing-feed";

type Point = { x: number; y: number };
type Space = { id: string; floor: number; kind: string; group_id?: string; points: Point[] };
export type HousingPlanPreview = {
  blocks: { x: number; y: number; width: number; height: number; offered: boolean }[];
  offeredRooms: number;
  totalRooms: number;
};

function isSpace(value: unknown): value is Space {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<Space>;
  return (
    typeof s.id === "string" &&
    typeof s.kind === "string" &&
    Number.isInteger(s.floor) &&
    Array.isArray(s.points) &&
    s.points.length >= 3 &&
    s.points.length <= 64 &&
    s.points.every((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y))
  );
}

function bounds(points: Point[]) {
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
}

function edges(points: Point[]) {
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    return length ? [{ a, b, length, tx: (b.x - a.x) / length, ty: (b.y - a.y) / length }] : [];
  });
}

// The app assigns storage to the neighbouring room sharing the longest wall,
// preferring any room over a hallway. Compare polygon edges before fitting the tile.
function sharedWall(storage: Space, room: Space) {
  let total = 0;
  const candidate = edges(room.points);
  for (const a of edges(storage.points)) {
    for (const b of candidate) {
      if (a.tx * b.tx + a.ty * b.ty > -0.999) continue;
      const distance = (p: Point) => Math.abs((p.x - a.a.x) * a.ty - (p.y - a.a.y) * a.tx);
      if (distance(b.a) > 0.4 || distance(b.b) > 0.4) continue;
      const along = (p: Point) => (p.x - a.a.x) * a.tx + (p.y - a.a.y) * a.ty;
      const start = along(b.a),
        end = along(b.b);
      total += Math.max(
        0,
        Math.min(a.length, Math.max(start, end)) - Math.max(0, Math.min(start, end)),
      );
    }
  }
  return total;
}

/** ShareMapDetailDrawing's preview uses fitted block bounds, without entry markers or labels. */
export function housingPlanPreview(
  raw: unknown,
  kind: HousingKind,
  rooms: HousingRoom[],
): HousingPlanPreview | null {
  if (!raw || typeof raw !== "object" || !("spaces" in raw) || !("offered_ids" in raw)) return null;
  if (
    !Array.isArray(raw.spaces) ||
    raw.spaces.length > 24 ||
    !raw.spaces.every(isSpace) ||
    !Array.isArray(raw.offered_ids)
  )
    return null;
  const spaces: Space[] = raw.spaces.filter(
    (s) =>
      !(
        s.kind === "entry" &&
        (kind === "rooms" || (s.id.startsWith("share-entry-marker-") && s.points.length === 3))
      ),
  );
  if (!spaces.length) return null;
  // The public detail shape retains original offers even after a room is taken.
  const takenIds = new Set(rooms.filter((room) => room.taken).map((room) => room.id));
  const offered = new Set(
    kind === "entire" && rooms[0]?.taken ? [] : raw.offered_ids.filter((id) => !takenIds.has(id)),
  );
  const floor = (spaces.find((s) => offered.has(s.id)) ?? spaces[0]).floor;
  const group = (s: Space) => (s.group_id ? JSON.stringify([s.floor, s.kind, s.group_id]) : s.id);
  const groups = new Map(spaces.map((s) => [s.id, group(s)]));
  for (const storage of spaces.filter((s) => s.kind === "storage")) {
    const [owner] = spaces
      .filter((s) => s.floor === storage.floor && s.kind !== "storage")
      .map((room) => ({ room, length: sharedWall(storage, room) }))
      .filter((c) => c.length > 0.001)
      .sort(
        (a, b) =>
          Number(a.room.kind === "hallway") - Number(b.room.kind === "hallway") ||
          b.length - a.length,
      );
    if (owner) groups.set(storage.id, group(owner.room));
  }
  const offeredGroups = new Set(
    spaces.filter((s) => offered.has(s.id)).map((s) => groups.get(s.id)),
  );
  const rentalGroups = new Set(
    spaces.filter((s) => ["bedroom", "living", "other", "study"].includes(s.kind)).map(group),
  );
  const shown = spaces.filter((s) => s.floor === floor);
  const box = bounds(shown.flatMap((s) => s.points));
  const w = box.right - box.left,
    h = box.bottom - box.top;
  if (w <= 0 || h <= 0) return null;

  const size = 76,
    padding = 8,
    gap = 2;
  const scale = (size - 2 * padding + gap) / Math.max(w, h);
  const blocks = shown.map((s) => {
    const b = bounds(s.points);
    return {
      x: (size - w * scale) / 2 + (b.left - box.left) * scale + gap / 2,
      y: (size - h * scale) / 2 + (b.top - box.top) * scale + gap / 2,
      width: Math.max(0, (b.right - b.left) * scale - gap),
      height: Math.max(0, (b.bottom - b.top) * scale - gap),
      offered: offeredGroups.has(groups.get(s.id)),
    };
  });
  return {
    blocks,
    offeredRooms: [...rentalGroups].filter((r) => offeredGroups.has(r)).length,
    totalRooms: rentalGroups.size,
  };
}
