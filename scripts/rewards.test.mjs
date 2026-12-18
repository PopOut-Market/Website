import { test } from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";
import { createClient } from "@supabase/supabase-js";
import { allowedApproval, checkRewards } from "./rewards.browser.mjs";
const { invitationRows, readyStock } = await createJiti(import.meta.url).import(
  "../lib/supabase/reward-dashboard.ts",
);
const client = (fetch) =>
  createClient("https://example.invalid", "fixture", {
    global: { fetch },
    auth: { persistSession: false, autoRefreshToken: false },
  });

test("only one specific QA claim may be approved", () => {
  const fixture = { title: "QuestQA abcdef012345", claim: 9 },
    body = { p_claim_id: 9, p_approve: true };
  assert.ok(allowedApproval(fixture, body));
  for (const changed of [{ p_claim_id: 10 }, { p_approve: false }, { p_note: "extra" }])
    assert.ok(!allowedApproval(fixture, { ...body, ...changed }));
  assert.ok(!allowedApproval({ ...fixture, title: "Real listing" }, body));
});

test("ready stock matches allocation predicates and requests no card values", async () => {
  let captured;
  const db = client(async (url, init) => {
    captured = { url: new URL(url), method: init.method };
    return new Response(null, { headers: { "content-range": "*/4" } });
  });
  const t = "2026-01-01T00:00:00.000Z";
  const result = await readyStock(db, "fixture", t);
  assert.equal(result.count, 4);
  assert.equal(captured.method, "HEAD");
  assert.deepEqual(Object.fromEntries(captured.url.searchParams), {
    select: "id",
    product_id: "eq.fixture",
    status: "eq.available",
    ready_at: "lte." + t,
    in_store_number: "not.is.null",
    online_number: "not.is.null",
    card_pin: "not.is.null",
  });
});

test("invitation list crosses a full page in stable order and propagates page two errors", async () => {
  for (const fail of [false, true]) {
    const pages = [];
    const db = client(async (url) => {
      const q = new URL(url).searchParams;
      pages.push([q.get("offset"), q.get("limit"), q.get("order")]);
      if (fail && pages.length === 2)
        return Response.json({ message: "unavailable" }, { status: 400 });
      return Response.json(
        Array.from({ length: pages.length === 1 ? 1000 : 1 }, () => ({ paid: true })),
      );
    });
    const result = await invitationRows(db);
    assert.deepEqual(pages, [
      ["0", "1000", "created_at.asc,id.asc"],
      ["1000", "1000", "created_at.asc,id.asc"],
    ]);
    if (fail) assert.ok(result.error);
    else assert.equal(result.data.length, 1001);
  }
});

test("browser check refuses a different project or non-local Website before navigation", async () => {
  const page = {
    route() {
      throw Error("unexpected browser operation");
    },
  };
  await assert.rejects(checkRewards(page, "http://127.0.0.1:3037", {}, "https://example.invalid"), {
    name: "AssertionError",
  });
  await assert.rejects(
    checkRewards(page, "https://example.invalid", {}, "https://yywerlbmbhckfvfoyfif.supabase.co"),
    { name: "AssertionError" },
  );
});

test("Reward reads keep internal errors out of operator responses", async (t) => {
  const { api, request, server } = await import("./admin-fixtures.mjs");
  server(t, () => Response.json({ message: "DB_PRIVATE_MARKER" }, { status: 500 }));
  for (const route of ["invitations", "vouchers", "reward-history"]) {
    const response = await api(route).GET(request(route, { ip: route }));
    assert.equal(response.status, 500);
    assert.doesNotMatch(await response.text(), /DB_PRIVATE_MARKER/);
  }
});
