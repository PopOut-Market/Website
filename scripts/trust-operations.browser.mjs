import assert from "node:assert/strict";

export async function checkTrust(page, origin, f, staging) {
  assert.equal(origin, "http://127.0.0.1:3037");
  assert.equal(staging, "https://yywerlbmbhckfvfoyfif.supabase.co");
  assert.match(f.name, /^CaseQA[a-f0-9]{6}$/);
  assert.equal(f.peer, "PeerQA" + f.name.slice(6));
  assert.match(f.subject, /^[a-f0-9-]{36}$/);
  const root = origin + "/admin-super/dashboard/trust/";
  const endpoint = "/api/admin/trust/";
  const reason = "TrustQA " + f.name.slice(6);
  let expected;
  await page.route("**/*", (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (![origin, staging].includes(url.origin)) return route.abort();
    if (["GET", "OPTIONS", "HEAD"].includes(req.method())) return route.continue();
    if (
      expected &&
      req.method() === "POST" &&
      url.origin === origin &&
      url.pathname === endpoint + expected.op
    ) {
      const body = req.postDataJSON();
      if (
        body.reason === reason &&
        (expected.op === "decide"
          ? body.case === f.key && body.version === expected.version && body.outcome === "confirmed"
          : body.verdict === f.verdict)
      ) {
        expected = null;
        return route.continue();
      }
    }
    return route.abort();
  });
  await page.goto(root + "users/" + f.subject);
  await page.getByRole("heading", { name: f.name + " · Trust Meter 300" }).waitFor();
  const used = f.stage === "void";
  await page
    .getByText("Yellow card at last scoring run " + (used ? "used" : "unused"), { exact: false })
    .waitFor();
  if (f.stage === "restored") {
    await page.goto(root + "monitor");
    await page.getByRole("heading", { name: "Recent batch runs" }).waitFor();
    await page.goto(root + "handbook");
    await page.getByText(f.digest, { exact: false }).waitFor();
    await checkAccountFailures(page, root, f);
    return;
  }
  const response = (op) => page.waitForResponse((r) => new URL(r.url()).pathname === endpoint + op);
  const result = response("detail");
  await page.getByRole("button", { name: /received ·/ }).click();
  const detail = await (await result).json();
  assert.equal(detail.case_key, f.key);
  assert.equal(detail.subject.id, f.subject);
  assert.equal(detail.reporter.nickname, f.peer);
  assert.equal(detail.tag, "no_show");
  assert.equal(detail.state, used ? "judged" : "waiting");
  assert.deepEqual(detail.payments, []);
  assert.ok(!detail.bond && detail.version);
  await page.getByRole("heading", { name: f.peer + " reported " + f.name }).waitFor();
  const form = page.locator('section[aria-label="Verdict"]');
  const click = (name) => form.getByRole("button", { name, exact: true }).click();
  if (used) {
    assert.ok(f.verdict && f.verdict === detail.verdict_id);
    await click("Void verdict");
  }
  await form.locator("textarea").fill(reason);
  await click(used ? "Review void" : "Confirmed");
  const op = used ? "void" : "decide";
  expected = { op, version: detail.version };
  const saved = response(op);
  await click(used ? "Confirm void" : "Confirm verdict");
  assert.equal((await (await saved).json()).changed, true);
  assert.equal(expected, null);
  if (used) await page.getByRole("heading", { name: "Reopened after a void" }).waitFor();
  else await form.getByRole("button", { name: "Void verdict" }).waitFor();
}

// Only the case and account requests in this last phase are synthetic browser
// responses. The outer guard still blocks all writes, even on a routing miss.
async function checkAccountFailures(page, root, f) {
  let banned = false;
  const attempts = [];
  const key = "qa-closure";
  const profile = {
    id: f.subject,
    nickname: f.name,
    score: 300,
    warning_used: false,
    cases: [],
    trades: 0,
  };
  await page.route("**/api/admin/trust/**", (route) => {
    const req = route.request(),
      url = new URL(req.url());
    const op = url.pathname.split("/").pop();
    if (req.method() === "GET") {
      if (op === "history") return route.fulfill({ json: [] });
      if (op === "user") return route.fulfill({ json: { ...profile, banned } });
      if (op === "detail")
        return route.fulfill({
          json: { case_key: key, subject: profile, state: "waiting", tag: null, version: "v1" },
        });
    }
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      attempts.push([op, body.action ?? body.outcome, body.version]);
      if (op === "account" && body.subject === f.subject) {
        banned = body.action === "ban";
        return banned ? route.fulfill({ json: {} }) : route.abort();
      }
      if (op === "decide" && body.case === key)
        return route.fulfill({
          status: 409,
          json: { error: "Case changed. Reload before deciding." },
        });
    }
    return route.abort();
  });
  await page.goto(root + "users/" + f.subject + "?case=" + key);
  const button = (name) => page.getByRole("button", { name, exact: true });
  for (const action of ["Ban", "Unban"]) {
    await button(action).click();
    await page.getByLabel("Account action reason").fill("TrustQA");
    await button("Confirm " + action.toLowerCase()).click();
    await page
      .getByText(
        action === "Ban" ? /Case closure was not confirmed/ : /Account update not confirmed/,
      )
      .waitFor();
  }
  await button("Ban").waitFor();
  assert.deepEqual(attempts, [
    ["account", "ban", undefined],
    ["decide", "account_action", "v1"],
    ["account", "unban", undefined],
  ]);
}

// Replay the two known QA cases. Block browser writes and external links. The server records normal access audits.
export async function checkRefundHistory(page, origin, rows, staging) {
  assert.equal(origin, "http://127.0.0.1:3037");
  assert.equal(staging, "https://yywerlbmbhckfvfoyfif.supabase.co");
  assert.deepEqual(rows.map((r) => r.flow).sort(), ["bond", "sale"]);
  await page.route("**/*", (route) => {
    const req = route.request(),
      u = new URL(req.url());
    if (
      u.origin !== origin ||
      req.resourceType() === "image" ||
      !["GET", "HEAD", "OPTIONS"].includes(req.method())
    )
      return route.abort();
    return route.continue();
  });
  for (const row of rows) {
    assert.match(row.subject, /^[a-f0-9-]{36}$/);
    assert.match(row.case_key, /^(review|meetup)\/[a-f0-9-]{36}(\/[a-f0-9-]{36}\/(true|false))?$/);
    if (row.flow === "sale") assert.match(row.request, /^[a-f0-9-]{36}$/);
    const endpoint = "/api/admin/trust/";
    const read = (op) =>
      page.waitForResponse((r) => new URL(r.url()).pathname === endpoint + op && r.ok());
    const loaded = read("user");
    await page.goto(origin + "/admin-super/dashboard/trust/users/" + row.subject);
    const user = await (await loaded).json();
    assert.equal(user.id, row.subject);
    const list = page
      .getByRole("heading", { name: "Ratings and reports" })
      .locator("..")
      .getByRole("button");
    await list.first().waitFor();
    assert.equal(await list.count(), user.cases.length);
    const idx = user.cases.findIndex((c) => c.case_key === row.case_key);
    assert.ok(idx >= 0);
    const detail = read("detail");
    await list.nth(idx).click();
    const d = await (await detail).json();
    assert.equal(d.case_key, row.case_key);
    assert.equal(d.subject.id, row.subject);
    assert.equal(d.stripe_mode, "test");
    if (row.flow === "sale") assert.ok(Array.isArray(d.payments), "Payment data unavailable");
    const payment =
      row.flow === "sale"
        ? d.payments.find((p) => p.id === row.request)
        : d.voided_bonds?.find((b) => b.refund?.status === "full" && b.amount_cents === 500);
    const seller = row.flow === "sale" ? payment?.account : payment?.seller_account;
    const intent = row.flow === "sale" ? payment?.intent : payment?.payment_intent_id;
    assert.ok(seller && intent, "Missing test payment reference");
    const href = `https://dashboard.stripe.com/test/connect/accounts/${seller}/payments/${intent}`;
    const targets = await page
      .getByRole("link", { name: /Open payment in Stripe/ })
      .evaluateAll((links) => links.map((link) => link.href));
    assert.ok(targets.includes(href), "Expected the sandbox Connect payment link");
    if (row.flow === "sale") {
      const p = d.payments.find((p) => p.id === row.request);
      assert.ok(
        p &&
          p.state === "paid" &&
          p.amount === 2400 &&
          p.refunded === 2400 &&
          p.reviews.some((r) => r.action === "refund_review"),
      );
      const panel = page
        .locator("section")
        .filter({ hasText: row.request })
        .filter({ has: page.getByLabel("Payment review reason") });
      await panel.getByText(/Refunded A\$24\.00/).waitFor();
      await panel
        .getByText("Fully refunded. Only dispute reviews are available.", { exact: true })
        .waitFor();
      await panel.getByLabel("Payment review reason").fill("QA read-only control check");
      assert.equal(
        await panel.getByRole("button", { name: "Log refund review", exact: true }).isDisabled(),
        true,
      );
      assert.equal(
        await panel.getByRole("button", { name: "Log dispute review", exact: true }).isEnabled(),
        true,
      );
      await panel.getByLabel("Payment review reason").fill("");
      console.log("PASS · sale refund history and review guard");
    } else {
      assert.ok(
        [d.bond, ...(d.voided_bonds ?? [])].some(
          (b) => b?.amount === 500 && b.refund?.refunded === 500 && b.refund.status === "full",
        ),
      );
      const status = page.getByText("No further refund is due.", { exact: true }).locator("..");
      await status.getByText(/A\$5\.00 of A\$5\.00/).waitFor();
      console.log("PASS · full bond refund and no further refund due");
    }
  }
}
