import { createJiti } from "jiti";
import { test } from "node:test";
import assert from "node:assert/strict";
import { allowedReviewCall } from "./shop-ownership.browser.mjs";

const fixture = { id: 7, name: "PopOut QA Claim 012345abcdef", approve: true };
const payload = {
  p_request_id: 7,
  p_existing_shop_id: null,
  p_reason: null,
  p_approve: true,
  p_verification: { notes: fixture.name },
  p_expected_verification: { notes: fixture.name },
};
const decide = "admin_decide_shop_application_review";

test("browser writes are restricted to the verified synthetic request", () => {
  assert.equal(allowedReviewCall(decide, payload, fixture, true), true);
  assert.equal(allowedReviewCall(decide, payload, fixture, false), false);
  assert.equal(
    allowedReviewCall("admin_save_shop_application_review", payload, fixture, false),
    false,
  );
  assert.equal(
    allowedReviewCall("admin_save_shop_application_review", payload, fixture, true),
    true,
  );
  assert.equal(allowedReviewCall("admin_review_shop_application", payload, fixture, true), false);
  assert.equal(
    allowedReviewCall("admin_get_shop_application", { p_request_id: 10 }, fixture, true),
    false,
  );
  assert.equal(
    allowedReviewCall(decide, payload, { ...fixture, name: "Another shop" }, true),
    false,
  );
});

test("never connect an existing third-party shop, swap verdicts or submit another reviewer's edits", () => {
  for (const change of [
    { p_existing_shop_id: 2 },
    { p_approve: false },
    { p_request_id: 4 },
    { p_verification: null },
    { p_expected_verification: { notes: "different" } },
    { p_reason: "unexpected" },
  ]) {
    assert.equal(allowedReviewCall(decide, { ...payload, ...change }, fixture, true), false);
  }
  const decline = { ...fixture, approve: false };
  assert.equal(allowedReviewCall(decide, { ...payload, p_approve: false }, decline, true), false);
  assert.equal(
    allowedReviewCall(
      decide,
      { ...payload, p_approve: false, p_reason: "QA please clarify branch" },
      decline,
      true,
    ),
    true,
  );
});

test("reject missing or malformed request bodies before any read or decision", () => {
  for (const body of [undefined, null, false, [], "bad"]) {
    assert.equal(allowedReviewCall("admin_get_shop_application", body, fixture, true), false);
    assert.equal(allowedReviewCall(decide, body, fixture, true), false);
  }
});

test("an unfinished check can be saved, but a claimed confirmation needs independent evidence", () => {
  const { reviewFields, reviewErrors, declineVerification } = createJiti(import.meta.url)(
    "../lib/shop-review.ts",
  );
  const empty = reviewFields(null);
  assert.deepEqual(reviewErrors(empty, false), []);
  assert.ok(reviewErrors(empty, true).length);
  assert.ok(reviewErrors({ ...empty, confirmed: true }, false).length);
  const declined = declineVerification(null, "  needs proof  ");
  assert.equal(declined.notes, "needs proof");
  assert.equal(declined.business_confirmed, false);
  assert.equal(declined.application_confirmed, false);
  assert.equal(declined.confirmed_at, null);
});
