import assert from "node:assert/strict";

const staging = "https://yywerlbmbhckfvfoyfif.supabase.co";
export function allowedDismissal(f, body) {
  return (
    /^AdminQA [a-f0-9]{12}$/.test(f?.title) &&
    /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(f.id) &&
    body?.domain === "Secondhand" &&
    body.id === f.id &&
    body.action === "dismiss" &&
    !body.reason &&
    !body.version
  );
}

const reviewQueues = [
  "admin_list_pending_claims",
  "admin_list_nonreward_posts",
  "admin_list_housing_review",
  "admin_list_community_queue",
];
const photoQueue = "admin_list_photo_queue";
const queueUrls = new Set(
  [...reviewQueues, photoQueue].map((name) => staging + "/rest/v1/rpc/" + name),
);

// Supabase invokes read-only queue functions with POST. No decision RPC belongs here.
export function allowedQueueRead(method, url) {
  return method === "POST" && queueUrls.has(url);
}

async function checkContentReads(page, root) {
  const onlyReads = (route) => {
    const req = route.request();
    if (req.resourceType() === "image") return route.abort();
    if (allowedQueueRead(req.method(), req.url())) return route.continue();
    if (["GET", "HEAD", "OPTIONS"].includes(req.method())) return route.fallback();
    return route.abort();
  };
  async function load(path, names) {
    const responses = names.map((name) =>
      page.waitForResponse(
        (r) => r.request().method() === "POST" && r.url() === staging + "/rest/v1/rpc/" + name,
      ),
    );
    const [, ...queues] = await Promise.all([page.goto(root + "content/" + path), ...responses]);
    for (const queue of queues) {
      assert.ok(queue.ok());
      assert.ok(Array.isArray(await queue.json()));
    }
  }
  await page.route("**/*", onlyReads);
  try {
    await load("review", reviewQueues);
    await page.getByRole("heading", { name: /New posts/ }).waitFor();
    await page
      .getByRole("button", { name: /^All\s*\d/ })
      .first()
      .waitFor();
    console.log("PASS · review queues");

    await load("photos", [photoQueue]);
    await page
      .getByText(/Every uploaded profile photo/)
      .first()
      .waitFor();
    await page.getByText("cannot be undone", { exact: true }).first().waitFor();
    console.log("PASS · profile photo queue");

    await page.goto(root + "content/moderation");
    for (const [mode, button, hint] of [
      ["title", "By title", "e.g. bike, sofa, iphone"],
      ["seller", "By seller", "e.g. sooyoung"],
    ]) {
      await page.getByRole("button", { name: button, exact: true }).first().click();
      const input = page.getByPlaceholder(hint, { exact: true }).first();
      const query = "QA" + crypto.randomUUID().replaceAll("-", "").slice(0, 10);
      await input.fill(query);
      const [res] = await Promise.all([
        page.waitForResponse((r) => {
          const u = new URL(r.url());
          return (
            u.origin === new URL(root).origin &&
            u.pathname === "/api/admin/search-posts" &&
            u.searchParams.get("mode") === mode &&
            u.searchParams.get("q") === query
          );
        }),
        input.press("Enter"),
      ]);
      assert.ok(res.ok());
      const output = await res.json();
      assert.ok(Array.isArray(output.results) && output.results.length === 0);
      await page.getByText("No listings found.", { exact: true }).first().waitFor();
    }
    console.log("PASS · restriction lookup");
  } finally {
    await page.unroute("**/*", onlyReads);
  }
}

// Fresh authenticated staging QA context. Never select the first report by position.
export async function checkAdmin(page, origin, fixture, serverUrl) {
  assert.equal(serverUrl, staging);
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const root = origin + "/admin-super/dashboard/";
  let selected = false,
    submitted = false;
  await page.route("**/*", (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (![origin, staging].includes(url.origin)) return route.abort();
    if (["GET", "HEAD", "OPTIONS"].includes(req.method())) return route.continue();
    if (
      req.method() === "POST" &&
      url.origin === origin &&
      url.pathname === "/api/admin/content-reports" &&
      selected &&
      !submitted &&
      allowedDismissal(fixture.report, req.postDataJSON())
    ) {
      submitted = true;
      return route.continue();
    }
    return route.abort();
  });
  async function visit(path, endpoint) {
    const ready = page.waitForResponse(
      (r) => r.url().split("?")[0] === origin + "/api/admin/" + endpoint && r.status() === 200,
    );
    await page.goto(root + path);
    const response = await ready;
    assert.ok(response.headers()["cache-control"]?.includes("no-store"));
    const data = await response.json();
    console.log("PASS · Admin " + endpoint);
    return data;
  }
  if (fixture.feedback) {
    // Exercise the real retry surface without invalidating the QA session.
    await page.route(origin + "/api/admin/me", (route) =>
      route.fulfill({ status: 503, json: { error: "Unavailable" } }),
    );
    await page.goto(root + "feedback");
    await page.getByRole("button", { name: "Try again" }).waitFor();
    assert.equal(await page.getByPlaceholder("Search feedback...").count(), 0);
    await page.unroute(origin + "/api/admin/me");
    const ready = page.waitForResponse(
      (r) => r.url() === origin + "/api/admin/feedback" && r.status() === 200,
    );
    await page.getByRole("button", { name: "Try again" }).click();
    const response = await ready;
    assert.ok(response.headers()["cache-control"]?.includes("no-store"));
    const data = await response.json();
    const search = page.getByPlaceholder("Search feedback...");
    for (const row of fixture.feedback) {
      assert.match(row.body, /^PopOutQA(ios|android)[a-f0-9]{12}$/);
      const matches = data.rows.filter((r) => r.content === row.body);
      assert.equal(matches.length, 1);
      assert.ok(!("user_id" in matches[0]));
      for (const key of ["os_name", "os_version", "locale", "app_version"])
        assert.ok(matches[0][key] === row[key]);
      await search.fill(row.body.toLowerCase());
      const card = page.getByText(row.body, { exact: true }).locator("..");
      await card.getByText(row.os_name + " " + row.os_version, { exact: true }).waitFor();
      await card.getByText(row.locale, { exact: true }).waitFor();
      await card.getByText(row.app_version, { exact: false }).waitFor();
    }
    await search.fill(fixture.feedback[0].body + "absent");
    await page.getByText("No feedback found.").waitFor();
    // Synthetic auth events in this isolated browser only. The first probe
    // fails during refresh. The second, for another user, must hide old state.
    await page.route(origin + "/api/admin/me", (route) =>
      route.fulfill({ status: 503, json: { error: "Unavailable" } }),
    );
    for (const same of [true, false]) {
      const probe = page.waitForResponse(
        (r) => r.url() === origin + "/api/admin/me" && r.status() === 503,
      );
      await page.evaluate((sameUser) => {
        const session = JSON.parse(localStorage.getItem("popout-admin-auth"));
        const bus = new BroadcastChannel("popout-admin-auth");
        bus.postMessage({
          event: sameUser ? "TOKEN_REFRESHED" : "SIGNED_IN",
          session: {
            access_token: sameUser ? "test-refresh" : "test-switch",
            user: { id: sameUser ? session.user.id : "test-switch" },
          },
        });
        bus.close();
      }, same);
      await probe;
      if (same) {
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            ),
        );
        assert.ok(await search.isVisible());
        assert.ok((await search.inputValue()).endsWith("absent"));
      } else {
        await page.getByRole("button", { name: "Try again" }).waitFor();
        assert.equal(await search.count(), 0);
      }
    }
    await page.unroute(origin + "/api/admin/me");
    // Verify local-only logout without invalidating the launcher's real session.
    let localLogout = false;
    await page.route(staging + "/auth/v1/logout**", (route) => {
      localLogout = new URL(route.request().url()).searchParams.get("scope") === "local";
      return route.fulfill({ status: 204 });
    });
    await page.route(origin + "/api/admin/me", (route) =>
      route.fulfill({ status: 403, json: { error: "Denied" } }),
    );
    await page.getByRole("button", { name: "Try again" }).click();
    await page.waitForURL(origin + "/admin-super/admin-login");
    assert.ok(
      localLogout && (await page.evaluate(() => !localStorage.getItem("popout-admin-auth"))),
    );
    assert.equal(await search.count(), 0);
    console.log(
      "PASS · retry, feedback metadata, filter, refresh, account switch and local logout",
    );
  }
  if (fixture.system) {
    const activity = page.waitForResponse(
      (r) => r.url().split("?")[0] === origin + "/api/admin/city-activity" && r.ok(),
    );
    const overview = await visit("", "overview");
    assert.ok(
      Number.isSafeInteger(overview.users.active) && Number.isSafeInteger(overview.posts.total),
    );
    const response = await activity;
    assert.ok(response.headers()["cache-control"]?.includes("no-store"));
    const { rows } = await response.json();
    const cities = ["Melbourne", "Sydney", "Brisbane", "Perth"];
    if (rows.some((r) => r.city === "Unassigned")) cities.push("Unassigned");
    assert.ok(rows.every((r) => cities.includes(r.city)));
    for (const [metric, label] of Object.entries({
      users: "Users",
      secondhand: "Active secondhand",
      share: "Active room listings",
      rent: "Active whole-place listings",
      reports: "Pending reports",
    })) {
      for (const city of ["All cities", ...cities]) {
        const count = rows.filter(
          (r) => r.metric === metric && (city === "All cities" || r.city === city),
        ).length;
        await page
          .getByRole("link", { name: city + ", " + label + ", " + count, exact: true })
          .waitFor();
      }
    }
    console.log("PASS · rendered city totals for all five metrics");
  }
  if (fixture.reads || fixture.system) {
    const map = await visit("user-map", "user-map");
    assert.ok(
      map.totalUsers ===
        map.unassigned + map.outsideServiceArea + map.suburbs.reduce((n, s) => n + s.users, 0),
    );
    console.log("PASS · user map accounting");
  }
  if (fixture.reads) {
    const inbox = await visit("team-accounts/inbox", "account-inbox");
    assert.ok(
      inbox.accounts.length === 30 &&
        inbox.accounts.every((a) => a.received === null || Number(a.received) >= 0),
    );
    const accounts = await visit("team-accounts/accounts", "accounts");
    assert.ok(Array.isArray(accounts.accounts));
    await visit("trust/users", "users");
    const data = await visit(
      "generate-report?type=weekly&start=2026-12-01&end=2026-12-07",
      "report",
    );
    assert.ok(data.posts.length === data.allPostStatuses.length);
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Export PDF" }).click(),
    ]);
    try {
      assert.ok(file.suggestedFilename().endsWith("Weekly report.pdf"));
      const { PDFDocument } = await import("pdf-lib");
      const parts = [];
      for await (const part of await file.createReadStream()) parts.push(part);
      const pdf = await PDFDocument.load(Buffer.concat(parts));
      assert.equal(pdf.getPageCount(), 1);
      assert.ok(pdf.getPage(0).getHeight() > 0);
      console.log("PASS · weekly PDF downloaded and parsed");
    } finally {
      await file.delete();
    }
    await checkContentReads(page, root);
    await visit("", "overview");
  }
  if (fixture.report) {
    const f = fixture.report;
    await page.goto(root + "content/reports");
    const row = page.getByRole("button").filter({ has: page.getByText(f.title, { exact: true }) });
    await row.click();
    selected = true;
    const changed = page.waitForResponse(
      (r) => r.url() === origin + "/api/admin/content-reports" && r.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Dismiss", exact: true }).click();
    assert.ok((await (await changed).json()).changed === true && submitted);
    await page.getByText("Decision recorded", { exact: true }).waitFor();
    await row.waitFor({ state: "hidden" });
    console.log("PASS · synthetic report dismissed and left pending list");
  }
}
