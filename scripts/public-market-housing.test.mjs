import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
const root = fileURLToPath(new URL("../", import.meta.url));
const load = createJiti(import.meta.url, { alias: { "@": root } });
const { fetchMarketListings } = load("../lib/supabase/fetch-market-listings.ts");
const { fetchMarketPostDetail } = load("../lib/supabase/fetch-market-post-detail.ts");
const { parseHousingFeed } = load("../lib/housing-feed.ts");
const options = {
  suburbId: 1,
  stateCode: "WA",
  offset: 0,
  limit: 99,
  locale: "ko",
  jitterSeed: 7,
  kmSuffix: "km",
  sellerFallback: "Seller",
};
const row = {
  id: 42,
  title: "Table",
  price_cents: 1200,
  post_lat: 1,
  post_lng: 2,
  has_meetup_location: false,
  has_local_listing: false,
};
test("market pagination stays in the selected state, category omits sold items, pins require consent", async () => {
  const calls = [];
  const client = {
    rpc(name, args) {
      calls.push({ name, args });
      return {
        data: [
          row,
          { ...row, id: 43, status: "sold" },
          { ...row, id: 44, status: "reserved", has_meetup_location: true },
          null,
        ],
      };
    },
  };
  assert.deepEqual((await fetchMarketListings(client, { ...options, suburbId: 0 })).products, []);
  assert.equal(calls.length, 0);
  const first = await fetchMarketListings(client, options);
  assert.equal(first.hasLocalListing, false);
  assert.equal(first.products[0].meetupPoint, null);
  assert.equal(calls[0].name, "get_home_feed");
  assert.equal(calls[0].args.p_state_code, "WA");
  assert.equal(calls[0].args.p_locale, "ko");
  assert.equal(calls[0].args.p_limit, 50);
  assert.equal(calls[0].args.p_jitter_seed, 7);
  assert.ok(!("p_continuation_state" in calls[0].args));
  const next = await fetchMarketListings(client, { ...options, offset: 50, categoryTopId: 3 });
  assert.deepEqual(
    next.products.map((p) => p.id),
    ["42", "44"],
  );
  assert.deepEqual(next.products[1].meetupPoint, { lat: 1, lng: 2 });
  assert.equal(calls[1].args.p_continuation_state, "WA");
  assert.equal(calls[1].args.p_category_v2_top_id, 3);
  assert.ok(!("p_jitter_seed" in calls[1].args));
});
test("invalid, removed, ambiguous or mismatched posts cannot fetch views or related listings", async () => {
  const calls = [];
  let data = [row];
  const client = {
    rpc(name) {
      calls.push(name);
      return { data };
    },
  };
  const read = (postId) => fetchMarketPostDetail(client, { ...options, postId });
  for (const id of ["", "-1", "2e3", "invalid", "9223372036854775808"])
    assert.deepEqual(await read(id), { detail: null, errorMessage: null });
  assert.equal(calls.length, 0);
  for (data of [[], [row, row], [{ ...row, id: 43 }]]) {
    assert.deepEqual(await read("42"), { detail: null, errorMessage: null });
  }
  assert.deepEqual(calls, Array(3).fill("get_post_detail_v3"));
});
test("only a missing function triggers legacy fallback, a revoked post disappears on the next read", async () => {
  let data = [row];
  const calls = [];
  const client = {
    rpc(name) {
      calls.push(name);
      if (name === "get_post_detail_v3") return { error: { code: "PGRST202" } };
      if (name === "get_post_view_count") return { error: { message: "timeout" } };
      return { data };
    },
  };
  const read = () => fetchMarketPostDetail(client, { ...options, postId: "42" });
  const initial = await read();
  assert.equal(initial.detail.id, "42");
  assert.equal(initial.detail.viewCount, null);
  data = [];
  assert.equal((await read()).detail, null);
  assert.deepEqual(calls, [
    "get_post_detail_v3",
    "get_post_detail_v2",
    "get_post_view_count",
    "get_post_detail_v3",
    "get_post_detail_v2",
  ]);
  calls.length = 0;
  client.rpc = (name) => {
    calls.push(name);
    return { error: { code: "42501", message: "denied" } };
  };
  assert.deepEqual(await read(), { detail: null, errorMessage: "denied" });
  assert.deepEqual(calls, ["get_post_detail_v3"]);
});
test("public Rentals and seller cards omit private fields inside rooms and respect skipped plans", () => {
  const item = {
    id: "a",
    kind: "rooms",
    availability: "available",
    address: "HIDDEN",
    photos: [{ path: "HIDDEN" }],
    layout_skipped: true,
    plan: { secret: "HIDDEN" },
    rooms: [
      { id: "a", taken: true, notes: "HIDDEN" },
      { id: "b", taken: false, rent_cents: 35000 },
    ],
  };
  const result = parseHousingFeed({
    items: [item, { ...item, availability: "deleted" }, null],
    next_cursor: { page: 2 },
  });
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].photoCount, 1);
  assert.equal(result.items[0].plan, null);
  assert.equal(result.items[0].rooms[1].rent_cents, 35000);
  assert.equal(result.items[0].rooms[0].taken, true);
  assert.deepEqual(result.next, { page: 2 });
  assert.doesNotMatch(JSON.stringify(result), /HIDDEN/);
});
