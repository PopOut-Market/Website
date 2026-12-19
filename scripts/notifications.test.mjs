import { test } from "node:test";
import assert from "node:assert/strict";
import { checkShopReceipts } from "./notifications.browser.mjs";

function receipt(status) {
  return {
    id: status,
    kind: "shop_application_update",
    payload: { status },
    dedup_key: "shop_application:7:" + status,
  };
}

test("one submission receipt survives either review outcome", () => {
  checkShopReceipts([receipt("waiting")], 7);
  for (const status of ["approved", "declined"]) {
    checkShopReceipts([receipt(status), receipt("waiting")], 7, status);
  }
});
test("reject duplicate, wrong, replaced and missing review receipts", () => {
  const waiting = receipt("waiting");
  const declined = receipt("declined");
  for (const rows of [
    [waiting],
    [waiting, declined, declined],
    [waiting, receipt("approved")],
    [waiting, { ...declined, id: waiting.id }],
    [waiting, { ...declined, kind: "welcome" }],
    [waiting, { ...declined, dedup_key: "shop_application:70:declined" }],
  ]) {
    assert.throws(() => checkShopReceipts(rows, 7, "declined"));
  }
});
test("no review notes, contact, application or business data can enter the receipt", () => {
  for (const key of [
    "decision_reason",
    "notes",
    "abn",
    "shop_id",
    "contact",
    "evidence_path",
    "applicant_id",
  ]) {
    const row = receipt("declined");
    row.payload[key] = "forbidden";
    assert.throws(() => checkShopReceipts([receipt("waiting"), row], 7, "declined"), /status only/);
  }
});
