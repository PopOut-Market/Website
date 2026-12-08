import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
  jsx: { runtime: "automatic" },
});
const { housingApi, housingReasons, housingTitle, reportTarget, unavailable } = load(
  "../lib/supabase/admin-housing.ts",
);
const { ReportEvidence } = load("../components/admin/housing-evidence.tsx");
const id = "00000000-0000-4000-8000-000000000001";
const listing = {
  housing_listing_id: id,
  kind: "rooms",
  suburb: "Carlton",
  description: "Current description",
  room_prices: [],
  photo_paths: [],
};
test("report targets preserve post titles and distinguish Housing UUIDs", () => {
  const titles = new Map([[42, "Desk"]]),
    labels = new Map([[id, housingTitle(listing)]]);
  assert.equal(reportTarget(42, null, titles, labels), "Desk");
  assert.equal(reportTarget(12, null, titles, labels), "Post #12");
  assert.equal(reportTarget(null, id, titles, labels), "Room · Carlton");
  assert.equal(housingTitle({ ...listing, kind: "entire" }), "Whole place · Carlton");
  assert.equal(housingTitle({ ...listing, suburb: null }), "Room · " + id);
  assert.equal(reportTarget(null, id, titles, new Map()), "Housing listing · " + id);
});
test("render report-time evidence, changes, legacy reports and deleted listings", () => {
  const snapshot = {
    ...listing,
    description: "Original description",
    room_prices: [{ rent_cents: 35000, bills_included: false }],
    edited_since_report: false,
  };
  const render = (snapshot, current) =>
    renderToStaticMarkup(createElement(ReportEvidence, { snapshot, current }));
  const same = render(snapshot, listing);
  assert.match(same, /Original description/);
  assert.match(same, /350/);
  assert.match(same, /Bills extra/);
  assert.doesNotMatch(same, /Edited since|Current description/);
  const edited = render({ ...snapshot, edited_since_report: true }, listing);
  assert.match(edited, /Original description.*Edited since this report.*Current description/s);
  assert.match(render(null, listing), /No snapshot.*Current description/s);
  assert.match(render(null, null), /No snapshot.*listing is gone/s);
});
test("Housing allows the seven app reasons", () => {
  assert.deepEqual(Object.keys(housingReasons), [
    "scam_fraud",
    "fake_or_misleading",
    "already_taken",
    "unsafe_or_illegal_housing",
    "discriminatory_or_offensive",
    "spam",
    "other",
  ]);
  assert.equal(housingReasons.already_taken, "Already taken but still listed");
});
test("operator reads and decisions use the provided session and exact RPC arguments", async () => {
  const calls = [];
  const api = housingApi({
    rpc: async (name, args) => {
      calls.push([name, args]);
      return { data: { changed: true }, error: null };
    },
  });
  await api.listing(id);
  await api.snapshot(id);
  await api.search("Park", "suburb", 50);
  await api.restricted(0);
  assert.deepEqual(await api.restrict(id, "spam", "  evidence  "), { changed: true });
  await api.reinstate(id);
  await api.resolve(7, false);
  await api.resolve(7, true);
  assert.deepEqual(calls, [
    ["admin_get_housing_listing_for_moderation", { p_listing_id: id }],
    ["admin_get_housing_report_snapshot", { p_report_id: id }],
    [
      "admin_search_housing_listings",
      { p_query: "Park", p_mode: "suburb", p_limit: 50, p_offset: 50 },
    ],
    ["admin_list_housing_restrictions", { p_limit: 50, p_offset: 0 }],
    [
      "admin_restrict_housing_listing",
      { p_listing_id: id, p_reason_code: "spam", p_note: "evidence" },
    ],
    ["admin_reinstate_housing_listing", { p_listing_id: id }],
    ["admin_resolve_housing_appeal", { p_appeal_id: 7, p_uphold: false }],
    ["admin_resolve_housing_appeal", { p_appeal_id: 7, p_uphold: true }],
  ]);
});
test("missing Housing RPCs have a dedicated state and access errors remain distinct", async () => {
  for (const [code, expected] of [
    ["PGRST202", unavailable],
    ["42883", unavailable],
    ["42501", "NOT_AUTHORIZED"],
  ]) {
    const api = housingApi({
      rpc: async () => ({ data: null, error: { code, message: "NOT_AUTHORIZED" } }),
    });
    await assert.rejects(api.restricted(0), { message: expected });
  }
});

test("Reports GET enriches each target independently and Housing triage patches post_reports", async (t) => {
  const { GET, PATCH } = load("../app/api/admin/reports/route.ts");
  const savedUrl = process.env.EXPO_PUBLIC_SUPABASE_URL,
    savedKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.EXPO_PUBLIC_SUPABASE_URL = "https://moderation.example";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-server-key";
  t.after(() => {
    for (const [key, value] of [
      ["EXPO_PUBLIC_SUPABASE_URL", savedUrl],
      ["SUPABASE_SERVICE_ROLE_KEY", savedKey],
    ]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const requests = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init),
      url = new URL(req.url),
      table = url.pathname.split("/").pop();
    requests.push({ table, url, method: req.method });
    const record = {
      reporter_id: id,
      reason: "spam",
      details: null,
      admin_notes: null,
      status: "pending",
      created_at: "2026-11-26",
    };
    const fixtures = {
      user: { id, email: "mock@example.test" },
      reward_admins: [{ user_id: id }],
      post_reports: [
        { ...record, id: "r1", post_id: 42, housing_listing_id: null },
        { ...record, id: "r2", post_id: null, housing_listing_id: id },
      ],
      user_reports: [],
      posts: [{ id: 42, raw_title: "Desk" }],
      housing_listings: [{ id, kind: "entire", suburb_id: "3" }],
      suburbs: [{ id: 3, name: "Carlton" }],
      profiles: [{ id, nickname: "Sam" }],
    };
    if (req.method === "PATCH") {
      assert.equal(table, "post_reports");
      assert.equal(url.searchParams.get("id"), "eq.r2");
      assert.deepEqual(await req.json(), { status: "reviewed", admin_notes: "Checked" });
      return new Response(null, { status: 204 });
    }
    assert.ok(table in fixtures, table);
    return Response.json(fixtures[table]);
  });
  const headers = { authorization: "Bearer test-session" };
  const response = await GET(new Request("https://example.test/api/admin/reports", { headers }));
  assert.equal(response.status, 200);
  const { rows } = await response.json();
  assert.equal(rows.find((r) => r.id === "r1").target, "Desk");
  const housing = rows.find((r) => r.id === "r2");
  assert.equal(housing.kind, "post");
  assert.equal(housing.target, "Whole place · Carlton");
  assert.equal(housing.housingListingId, id);
  assert.equal(requests.find((r) => r.table === "posts").url.searchParams.get("id"), "in.(42)");
  assert.match(
    requests.find((r) => r.table === "post_reports").url.searchParams.get("select"),
    /housing_listing_id/,
  );
  assert.equal(
    (
      await PATCH(
        new Request("https://example.test/api/admin/reports", {
          method: "PATCH",
          headers,
          body: JSON.stringify({
            id: housing.id,
            kind: housing.kind,
            status: "reviewed",
            admin_notes: "Checked",
          }),
        }),
      )
    ).status,
    200,
  );
});
