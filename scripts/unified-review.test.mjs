import { test } from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";
const { claimReceipt } = await createJiti(import.meta.url).import(
  "../lib/supabase/reward-dashboard.ts",
);

test("distinguish credit, cap, cancellation, replay and inconsistent answers", () => {
  const ok = { changed: true, status: "approved", credited: true, claim_id: 1 };
  assert.equal(claimReceipt(1, ok), "Kept · coins credited");
  assert.equal(
    claimReceipt(1, { ...ok, status: "closed_at_cap", credited: false }),
    "Kept · no coins credited",
  );
  assert.equal(
    claimReceipt(1, { claim_id: 1, changed: true, status: "cancelled" }),
    "Reward cancelled · no coins credited",
  );
  assert.equal(claimReceipt(1, { ...ok, changed: false }), "Already handled");
  for (const row of [
    null,
    {},
    { ...ok, claim_id: 2 },
    { ...ok, credited: false },
    { ...ok, status: "unexpected" },
  ])
    assert.throws(() => claimReceipt(1, row));
});
