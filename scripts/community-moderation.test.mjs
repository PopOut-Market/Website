import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createJiti } from "jiti";

const load = createJiti(import.meta.url, {
  jsx: { runtime: "automatic" },
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
const { GET, POST } = load("../app/api/admin/content-reports/route.ts");
const id = "00000000-0000-4000-8000-000000000001";
const version = "2026-12-17T01:02:03.456789+00:00";
const report = {
  domain: "Community",
  id: "74",
  action: "restrict",
  reason: "spam",
  version,
};

function setup(t) {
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
  const state = { allowed: true, calls: [], result: true, error: null };
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init);
    const target = new URL(req.url).pathname.split("/").pop();
    if (target === "user") return Response.json({ id });
    if (target === "profiles") return Response.json([{ id, is_deleted: false, is_banned: false }]);
    if (target === "reward_admins") return Response.json(state.allowed ? [{ user_id: id }] : []);
    assert.equal(req.headers.get("authorization"), "Bearer test-session");
    assert.equal(req.headers.get("apikey"), "public-test-key");
    state.calls.push([target, await req.json()]);
    return state.error
      ? Response.json({ code: state.error, message: "refused" }, { status: 400 })
      : Response.json(state.result);
  });
  const headers = { authorization: "Bearer test-session" };
  const url = "https://example.test/api/admin/content-reports";
  state.post = (body) =>
    POST(new Request(url, { method: "POST", headers, body: JSON.stringify(body) }));
  state.get = (offset) => GET(new Request(url + "?offset=" + offset, { headers }));
  return state;
}

test("Community restrict keeps the exact post version and surfaces conflicts and duplicate decisions", async (t) => {
  const db = setup(t);
  db.allowed = false;
  assert.equal((await db.post(report)).status, 403);
  assert.deepEqual(db.calls, []);
  db.allowed = true;
  db.error = "P0001";
  assert.equal((await db.post(report)).status, 409);
  assert.deepEqual(db.calls[0], [
    "admin_decide_content_report",
    {
      p_domain: "Community",
      p_id: "74",
      p_action: "restrict",
      p_reason: "spam",
      p_version: version,
    },
  ]);
  db.error = "42501";
  assert.equal((await db.post(report)).status, 403);
  db.error = null;
  db.result = false;
  const response = await db.post({ ...report, action: "dismiss" });
  assert.deepEqual(await response.json(), { changed: false });
  assert.equal(db.calls.at(-1)[1].p_action, "dismiss");
});

test("Community comment reinstatement uses the reply ID alone, never a UUID or numeric JS conversion", async (t) => {
  const db = setup(t);
  const restore = { ...report, action: "reinstate", id: "9007199254740993" };
  for (const invalid of [{ id }, { id: "-1" }, { id: 42 }, { domain: "Housing" }]) {
    assert.equal((await db.post({ ...restore, ...invalid })).status, 400);
  }
  assert.deepEqual(await (await db.post(restore)).json(), { changed: true });
  assert.deepEqual(db.calls, [["admin_reinstate_comment", { p_id: restore.id }]]);
});

test("Community evidence stays private and preserves supplied reporter details separately from content", async (t) => {
  const db = setup(t);
  assert.equal((await db.get(-1)).status, 400);
  const row = {
    domain: "Community",
    target_kind: "reply",
    id: "74",
    body: "Original comment",
    reason: "other",
    details: "Reason supplied by reporter",
  };
  db.result = [{ ...row, snapshot_photos: [] }];
  const response = await db.get(20);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await response.json(), [{ ...row, photos: [] }]);
  assert.deepEqual(db.calls, [["admin_content_reports", { p_offset: 20 }]]);
});

const { CommunityReportEvidence } = load("../components/admin/content-report-evidence.tsx");
const renderEvidence = (report) =>
  renderToStaticMarkup(createElement(CommunityReportEvidence, { report }));

test("Community reviewers see both voices, with the original labeled by target and escaped", () => {
  for (const [target_kind, label] of [
    ["post", "Reported post"],
    ["reply", "Reported comment"],
  ]) {
    const html = renderEvidence({
      target_kind,
      details: "Explanation <script>\nSecond line",
      body: "Original <b>text</b>",
    });
    assert.match(html, /Reporter’s explanation/);
    assert.ok(html.includes(label));
    assert.ok(html.includes("Explanation &lt;script&gt;\nSecond line"));
    assert.ok(html.includes("Original &lt;b&gt;text&lt;/b&gt;"));
    assert.equal(html.match(/<dd /g)?.length, 2);
  }
});

test("Community legacy reports and posts without a body keep the evidence that exists", () => {
  const legacy = renderEvidence({ target_kind: "reply", details: null, body: "Original" });
  assert.ok(legacy.includes("Original"));
  assert.doesNotMatch(legacy, /Reporter’s explanation/);
  const titleOnly = renderEvidence({ target_kind: "post", details: "Explanation", body: "  " });
  assert.ok(titleOnly.includes("Explanation"));
  assert.doesNotMatch(titleOnly, /Reported post/);
});

test("Report RPC errors retain status without forwarding SQL messages", async (t) => {
  const db = setup(t);
  for (const code of ["42501", "P0001"]) {
    db.error = code;
    const read = await db.get(0);
    const write = await db.post(report);
    assert.equal(read.status, code === "42501" ? 403 : 500);
    assert.equal(write.status, code === "42501" ? 403 : 409);
    for (const response of [read, write]) assert.doesNotMatch(await response.text(), /refused/);
  }
});
