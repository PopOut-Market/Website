import assert from "node:assert/strict";
import { verifyShopDecision } from "./shop-ownership.browser.mjs";

// Pass only rows for the synthetic request. Never put a real payload in an assertion diff.
export function checkShopReceipts(rows, requestId, verdict = null) {
  assert.ok(Number.isSafeInteger(requestId) && requestId > 0);
  assert.ok([null, "approved", "declined"].includes(verdict));
  const expected = verdict ? ["waiting", verdict] : ["waiting"];
  assert.ok(Array.isArray(rows) && rows.length === expected.length, "Missing or duplicate receipt");
  const seen = new Set();
  for (const status of expected) {
    const row = rows.find(
      (item) => item?.dedup_key === "shop_application:" + requestId + ":" + status,
    );
    assert.ok(row?.kind === "shop_application_update", "Wrong request, status or kind");
    assert.ok(typeof row.id === "string" && row.id && !seen.has(row.id), "Invalid receipt ID");
    seen.add(row.id);
    assert.ok(
      row.payload?.status === status && Object.keys(row.payload).length === 1,
      "Receipt must carry status only",
    );
  }
}

// readReceipts is a test-only reader scoped to the applicant and the exact QA request.
export async function verifyShopNotifications(page, origin, fixture, readReceipts) {
  const before = await readReceipts();
  checkShopReceipts(before, fixture.id);
  await verifyShopDecision(page, origin, fixture);
  const after = await readReceipts();
  checkShopReceipts(after, fixture.id, fixture.approve ? "approved" : "declined");
  assert.ok(
    after.some((row) => row.id === before[0].id && row.payload.status === "waiting"),
    "Original receipt replaced",
  );
  return after.map((row) => row.id);
}
