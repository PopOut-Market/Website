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
        {
          ...record,
          id: "00000000-0000-4000-8000-000000000002",
          post_id: null,
          housing_listing_id: id,
        },
      ],
      user_reports: [],
      posts: [{ id: 42, raw_title: "Desk" }],
      housing_listings: [{ id, kind: "entire", suburb_id: "3" }],
      suburbs: [{ id: 3, name: "Carlton" }],
      profiles: [{ id, nickname: "Sam", is_banned: false, is_deleted: false }],
    };
    if (req.method === "PATCH") {
      assert.equal(table, "post_reports");
      assert.equal(url.searchParams.get("id"), "eq.00000000-0000-4000-8000-000000000002");
      assert.deepEqual(await req.json(), { status: "reviewed", admin_notes: "Checked" });
      return Response.json([{ id: "00000000-0000-4000-8000-000000000002" }]);
    }
    assert.ok(table in fixtures, table);
    return Response.json(fixtures[table]);
  });
  const headers = { authorization: "Bearer test-session" };
  const response = await GET(new Request("https://example.test/api/admin/reports", { headers }));
  assert.equal(response.status, 200);
  const { rows } = await response.json();
  assert.equal(rows.find((r) => r.id === "r1").target, "Desk");
  const housing = rows.find((r) => r.id === "00000000-0000-4000-8000-000000000002");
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

test("Content reports use the operator's session and Housing report version for a decision", async (t) => {
  const { POST } = load("../app/api/admin/content-reports/route.ts");
  for (const [key, value] of Object.entries({
    EXPO_PUBLIC_SUPABASE_URL: "https://moderation.example",
    EXPO_PUBLIC_SUPABASE_ANON_KEY: "public-test-key",
    SUPABASE_SERVICE_ROLE_KEY: "server-test-key",
  })) {
    const old = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (old === undefined) delete process.env[key];
      else process.env[key] = old;
    });
  }
  let allowed = true,
    failure = null;
  const calls = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init);
    const target = new URL(req.url).pathname.split("/").pop();
    if (target === "user") return Response.json({ id });
    if (target === "profiles") return Response.json([{ id, is_deleted: false, is_banned: false }]);
    if (target === "reward_admins") return Response.json(allowed ? [{ user_id: id }] : []);
    assert.equal(target, "admin_decide_content_report");
    assert.equal(req.headers.get("authorization"), "Bearer test-session");
    assert.equal(req.headers.get("apikey"), "public-test-key");
    calls.push(await req.json());
    return failure
      ? Response.json({ code: failure, message: "refused" }, { status: 400 })
      : Response.json(true);
  });
  const decide = (action) =>
    POST(
      new Request("https://example.test/api/admin/content-reports", {
        method: "POST",
        headers: { authorization: "Bearer test-session" },
        body: JSON.stringify({ id, domain: "Housing", action, reason: "spam", version: "v1" }),
      }),
    );
  assert.equal((await decide("reinstate")).status, 400);
  allowed = false;
  assert.equal((await decide("restrict")).status, 403);
  assert.deepEqual(calls, []);
  allowed = true;
  assert.deepEqual(await (await decide("restrict")).json(), { changed: true });
  assert.deepEqual(calls, [
    { p_domain: "Housing", p_id: id, p_action: "restrict", p_reason: "spam", p_version: "v1" },
  ]);
  failure = "42501";
  assert.equal((await decide("restrict")).status, 403);
  failure = "P0001";
  assert.equal((await decide("dismiss")).status, 409);
  assert.equal(calls.length, 3);
  assert.equal(calls.at(-1).p_action, "dismiss");
});
