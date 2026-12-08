import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const root = fileURLToPath(new URL("../", import.meta.url));
const { fetchMelbourneHomeListings } = createJiti(import.meta.url, { alias: { "@": root } })(
  "../lib/supabase/server-feed.ts",
);

test("home keeps the first two eligible housing cards and their public plan previews", async (t) => {
  t.mock.method(globalThis, "fetch", async (input) => {
    const name = new URL(input).pathname.split("/").at(-1);
    const item = {
      id: "with-plan",
      kind: "rooms",
      availability: "available",
      suburb_id: 1,
      photos: [{ path: "cover.jpg" }],
      rooms: [{ id: "bedroom", rent_cents: 32000 }],
      layout_skipped: false,
      plan: {
        spaces: [
          {
            id: "bedroom",
            kind: "room",
            floor: 0,
            points: [
              { x: 0, y: 0 },
              { x: 4, y: 0 },
              { x: 4, y: 3 },
              { x: 0, y: 3 },
            ],
          },
        ],
        offered_ids: ["bedroom"],
      },
    };
    const responses = {
      housing_enabled: true,
      get_city_suburbs: [{ id: 1, name: "Southbank" }],
      get_home_feed: [],
      get_ranked_housing_feed: {
        items: [
          { ...item, photos: [] },
          { ...item, availability: "taken" },
          { ...item, suburb_id: 2 },
          { ...item, rooms: [] },
          item,
          { ...item, id: "skipped", layout_skipped: true },
          { ...item, id: "third" },
        ],
      },
    };
    return Response.json(responses[name]);
  });
  // Enable the public feed's configured path. All HTTP reads are mocked above.
  process.env.EXPO_PUBLIC_SUPABASE_URL = "https://example.invalid";
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "fixture";
  try {
    const { rooms } = await fetchMelbourneHomeListings("en", 3);
    assert.deepEqual(
      rooms.map((room) => room.id),
      ["with-plan", "skipped"],
    );
    assert.equal(rooms[0].suburbName, "Southbank");
    assert.equal(rooms[0].plan?.blocks.length, 1);
    assert.equal(rooms[1].plan, null);
  } finally {
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  }
});
