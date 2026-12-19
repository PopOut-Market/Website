// Requires a fresh, isolated Playwright page signed in as a staging QA reviewer.
// Never put a token or personal data in the fixture. Dispose of the page after one decision.
import assert from "node:assert/strict";

const staging = "https://yywerlbmbhckfvfoyfif.supabase.co";
const rpc = "/rest/v1/rpc/";
const reads = new Set([
  "admin_list_shop_applications",
  "admin_get_shop_application",
  "get_shop_public_profile",
  "find_shop_application_duplicates",
]);
const save = "admin_save_shop_application_review";
const decide = "admin_decide_shop_application_review";

export function allowedReviewCall(name, body, fixture, verified) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return false;
  if (reads.has(name))
    return name !== "admin_get_shop_application" || body.p_request_id === fixture.id;
  if (
    !verified ||
    !Number.isSafeInteger(fixture.id) ||
    fixture.id < 1 ||
    !/^PopOut QA (Claim|New) [a-f0-9]{12}$/.test(fixture.name) ||
    body.p_request_id !== fixture.id ||
    body.p_verification?.notes !== fixture.name
  )
    return false;
  if (name === save) return true;
  return (
    name === decide &&
    typeof fixture.approve === "boolean" &&
    body.p_approve === fixture.approve &&
    body.p_existing_shop_id === null &&
    body.p_reason === (fixture.approve ? null : "QA please clarify branch") &&
    body.p_expected_verification?.notes === fixture.name
  );
}

export async function verifyShopDecision(page, origin, fixture) {
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const { id, name, approve } = fixture;
  let verified = false;
  let sent = false;
  let step = "queue";
  const response = (fn) =>
    page.waitForResponse(
      (res) => res.url().split("?")[0] === staging + rpc + fn && res.request().method() === "POST",
    );
  await page.route("**/*", (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (![origin, staging].includes(url.origin)) return route.abort();
    if (["GET", "HEAD", "OPTIONS"].includes(req.method())) return route.continue();
    if (req.method() !== "POST" || url.origin !== staging || !url.pathname.startsWith(rpc))
      return route.abort();
    const fn = url.pathname.slice(rpc.length);
    let body;
    try {
      body = req.postDataJSON();
    } catch {
      return route.abort();
    }
    if (!allowedReviewCall(fn, body, fixture, verified)) return route.abort();
    if (fn === decide) {
      if (sent) return route.abort();
      sent = true;
    }
    return route.continue();
  });
  try {
    await page.goto(origin + "/admin-super/dashboard/shop-requests", { timeout: 45000 });
    const row = page.getByRole("button").filter({ hasText: name });
    await row.waitFor();
    const loaded = response("admin_get_shop_application");
    await row.click();
    const application = await (await loaded).json();
    assert.ok(
      application.id === id &&
        application.shop_name === name &&
        application.status === "waiting" &&
        application.is_own_application === false &&
        !application.already_managed &&
        application.applicant_name === "Synthetic QA" &&
        application.note === name &&
        application.is_new_shop === name.startsWith("PopOut QA New ") &&
        !application.verification,
    );
    verified = true;
    const panel = page.getByRole("article", { name: "Application " + id, exact: true });
    const button = (label) => panel.getByRole("button", { name: label, exact: true });
    const choice = approve ? "approval" : "decline";
    step = "decision prerequisites";
    await panel
      .getByRole("button", { name: approve ? /Approve application/ : /Decline application/ })
      .click();
    assert.ok(await button("Review " + choice).isDisabled());
    step = "save private review";
    await panel.getByPlaceholder(/Compared the branch/).fill(name);
    const saved = response(save);
    await button("Save review record").click();
    assert.ok((await saved).ok());
    if (approve) {
      if (application.is_new_shop) {
        step = "check duplicates";
        await button("Check existing shops").click();
        await panel.getByRole("radio", { name: /distinct shop/ }).check();
        await panel.getByRole("checkbox", { name: /I checked the storefront/ }).check();
      }
      step = "independent checks";
      await panel.getByRole("checkbox", { name: /I checked the active ABN/ }).check();
      await panel.locator("select").selectOption("visit");
      await panel.locator('input[type="datetime-local"]').fill("2026-01-01T12:00");
      await panel.getByPlaceholder(/shop address and person/).fill("QA synthetic storefront");
      await panel.getByPlaceholder(/shop.example\/contact/).fill("QA synthetic source");
      assert.ok(await button("Review approval").isDisabled());
      await panel.getByRole("checkbox", { name: /The shop confirmed/ }).check();
    } else {
      await panel.getByPlaceholder(/Please clarify/).fill("QA please clarify branch");
    }
    step = "review";
    await button("Review " + choice).click();
    await panel.getByText("Confirm " + choice + " · Application #" + id, { exact: true }).waitFor();
    assert.ok(!sent);
    step = "confirm";
    const result = response(decide);
    await button("Confirm " + choice).click();
    const res = await result;
    if (!res.ok()) {
      const e = await res.json();
      throw new Error(/^SHOP_[A-Z_]+$/.test(e.message) ? e.message : "Review RPC failed");
    }
    step = "queue refresh";
    await page.getByText(approve ? /Approved. The applicant/ : /Declined. The applicant/).waitFor();
    await row.waitFor({ state: "detached" });
  } catch (error) {
    throw new Error(
      "Shop review failed at " +
        step +
        " (" +
        (/^(SHOP_[A-Z_]+)$/.test(error.message) ? error.message : error.name) +
        ")",
    );
  }
}
