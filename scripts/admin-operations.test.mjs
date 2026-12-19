import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, existsSync } from "node:fs";
import { api, request, server, id } from "./admin-fixtures.mjs";
import { allowedDismissal, allowedQueueRead } from "./admin-operations.browser.mjs";

test("every top-level Admin method gates anonymous and banned operators before accessing data", async (t) => {
  const state = server(t, () => Response.json([]));
  state.profile.is_banned = true;
  const root = new URL("../app/api/admin/", import.meta.url);
  let count = 0;
  for (const path of readdirSync(root)) {
    if (!existsSync(new URL(path + "/route.ts", root))) continue;
    for (const [method, handler] of Object.entries(api(path))) {
      if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) continue;
      count++;
      for (const token of [false, true]) {
        const res = await handler(request(path, { token, method, ip: path }));
        assert.equal(res.status, token ? 403 : 401, method + " " + path);
      }
    }
  }
  assert.ok(count >= 21);
  assert.deepEqual(state.calls, []);
});
test("token, role removal, deleted/missing/malformed profiles, temporary failure and recovery", async (t) => {
  const s = server(t, () => Response.json([]));
  const probe = async () => api("me").GET(request("me"));
  assert.equal((await (await probe()).json()).userId, id);
  s.invalid = true;
  assert.equal((await probe()).status, 401);
  s.invalid = false;
  s.member = false;
  assert.equal((await probe()).status, 403);
  s.member = true;
  const profile = s.profile;
  for (const row of [
    null,
    { ...profile, is_deleted: true },
    { id },
    { ...profile, id: "someone else" },
  ]) {
    s.profile = row;
    assert.equal((await probe()).status, 403);
  }
  s.profile = profile;
  s.error = true;
  const failed = await probe();
  assert.equal(failed.status, 503);
  assert.doesNotMatch(await failed.text(), /private/);
  s.error = false;
  assert.equal((await probe()).status, 200);
  assert.deepEqual(s.calls, []);
});
test("throttle returns Retry-After without a lookup", async () => {
  const run = () => api("me").GET(request("me", { token: false, ip: "throttle" }));
  for (let i = 0; i < 60; i++) assert.equal((await run()).status, 401);
  const limited = await run();
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get("retry-after")) > 0);
});
test("calendar validation, address lookup and city filters reject invalid selectors", async (t) => {
  const s = server(t, () => Response.json([]));
  for (const query of [
    "",
    "start=2026-02-29&end=2026-03-01",
    "start=2026-04-02&end=2026-04-01",
    "start=2026-02-01T00:00&end=2026-03-01",
  ])
    assert.equal((await api("report").GET(request("report?" + query))).status, 400);
  for (const path of [
    "overview?city=Unknown",
    "review-author?domain=Housing&id=1",
    "review-author?domain=Unknown&id=1",
    "report-detail?postId=invalid",
    "search-posts?q=x",
  ])
    assert.equal((await api(path.split("?")[0]).GET(request(path))).status, 400, path);
  assert.deepEqual(s.calls, []);
});
test("leap day and month boundary use the next UTC midnight, sold_at and stable paging", async (t) => {
  const s = server(t, (table, q) => {
    const field = table === "transactions" ? "sold_at" : "created_at";
    assert.deepEqual(q.getAll(field), [
      "gte.2024-02-29T00:00:00.000Z",
      "lt.2024-03-01T00:00:00.000Z",
    ]);
    assert.ok(q.get("order"));
    return Response.json(
      Array(q.get("offset") === "0" ? 1000 : 1).fill({ [field]: "2024-02-29T23:59:59.999999Z" }),
    );
  });
  const res = await api("report").GET(request("report?start=2024-02-29&end=2024-02-29"));
  assert.equal(res.status, 200);
  const data = await res.json();
  for (const key of [
    "posts",
    "messages",
    "profiles",
    "allPostStatuses",
    "transactions",
    "interests",
  ])
    assert.equal(data[key].length, 1001);
  assert.equal(s.calls.length, 12);
});
test("missing boundaries, inactive areas and unassigned members reconcile without member identifiers", async (t) => {
  server(t, (table, q) => {
    if (table === "get_active_suburb_boundaries")
      return Response.json([
        { id: 1, boundary_geojson: JSON.stringify({ type: "Polygon", coordinates: [] }) },
        { id: 2, boundary_geojson: "broken" },
      ]);
    if (table === "suburbs") return new Response(null, { headers: { "content-range": "0-1/2" } });
    assert.equal(q.get("is_deleted"), "not.is.true");
    return Response.json(
      [1, 1, null, 2, 3].map((v, i) => ({
        id: "private" + i,
        verified_suburb_id: v,
        is_banned: i === 0,
      })),
    );
  });
  const res = await api("user-map").GET(request("user-map"));
  const data = await res.json();
  assert.deepEqual(
    [data.totalUsers, data.unassigned, data.outsideServiceArea, data.truncated],
    [5, 1, 2, true],
  );
  assert.equal(data.suburbs[0].users, 2);
  assert.equal(data.suburbs[0].banned, 1);
  assert.doesNotMatch(JSON.stringify(data), /private/);
});
test("legacy classification rejects malformed requests and never confirms a missing report", async (t) => {
  const s = server(t, () => Response.json([]));
  const patch = async (body) =>
    (await api("reports").PATCH(request("reports", { method: "PATCH", body }))).status;
  const row = { kind: "user", id, status: "reviewed" };
  for (const body of [
    null,
    { ...row, id: "bad" },
    { ...row, admin_notes: 1 },
    { ...row, status: "bad" },
  ])
    assert.equal(await patch(body), 400);
  assert.equal(await patch(row), 404);
  assert.deepEqual(s.calls, ["user_reports"]);
});
test("browser can only dismiss the selected QA fixture", () => {
  const fixture = { id, title: "AdminQA 012345abcdef" },
    body = { id, domain: "Secondhand", action: "dismiss" };
  assert.ok(allowedDismissal(fixture, body));
  for (const invalid of [
    { id: "other" },
    { domain: "Housing" },
    { action: "restrict" },
    { reason: "bad" },
  ])
    assert.ok(!allowedDismissal(fixture, { ...body, ...invalid }));
  assert.ok(!allowedDismissal({ ...fixture, title: "real" }, body));
});

test("Admin read failures never echo database error text to the dashboard or logs", async (t) => {
  const state = server(t, () =>
    Response.json({ message: "DB_PRIVATE_MARKER", code: "XX000" }, { status: 500 }),
  );
  const logged = t.mock.method(console, "error", () => {});
  const results = [];
  for (const path of [
    "overview",
    "city-activity",
    "accounts",
    "users",
    "reports",
    "report-detail?postId=42",
    "search-posts?q=chair",
  ]) {
    const route = path.split("?")[0];
    const response = await api(route).GET(request(path, { ip: route }));
    results.push([route, response.status, (await response.text()).includes("DB_PRIVATE_MARKER")]);
  }
  assert.ok(state.calls.length > 0);
  assert.deepEqual(
    results,
    results.map(([name]) => [name, 500, false]),
  );
  assert.doesNotMatch(
    JSON.stringify(logged.mock.calls.map((entry) => entry.arguments)),
    /DB_PRIVATE_MARKER/,
  );
});

test("content queue reads only allow the five staging RPC endpoints", () => {
  const base = "https://yywerlbmbhckfvfoyfif.supabase.co/rest/v1/rpc/";
  const photo = base + "admin_list_photo_queue";
  for (const name of [
    "pending_claims",
    "nonreward_posts",
    "housing_review",
    "community_queue",
    "photo_queue",
  ]) {
    assert.ok(allowedQueueRead("POST", base + "admin_list_" + name));
  }
  for (const url of [
    photo.replace("yywerlbmbhckfvfoyfif", "other"),
    photo + "?target=other",
    photo + "/other",
    base + "admin_review_claim",
    base + "admin_delete_photo",
    base + "admin_list_unknown",
  ]) {
    assert.equal(allowedQueueRead("POST", url), false);
  }
  assert.equal(allowedQueueRead("DELETE", photo), false);
});
