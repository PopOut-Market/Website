import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

import { createJiti } from "jiti";
import { checkApple, checkAndroid, checkDeployed } from "./app-links-contract.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
const load = createJiti(import.meta.url, { alias: { "@": root }, interopDefault: false });
const { parseShareTarget, fetchSharePreview, resolveSharedListingId } = load(
  "../lib/share-link/preview.ts",
);
const { getPublicSeller } = load("../lib/supabase/public-seller.ts");
const { FOOTER_CONTACT_EMAIL } = load("../lib/site-config.ts");
const nodemailer = load("nodemailer");
const { POST } = load("../app/api/contact/route.ts");
const { LOCALES } = load("../lib/site-i18n.ts");
const token = "a".repeat(24);
function fixture(t, reply) {
  process.env.EXPO_PUBLIC_SUPABASE_URL = "https://storage.example";
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon";
  t.mock.method(globalThis, "fetch", async (input, init) =>
    Response.json(reply(new URL(input).pathname.split("/").pop(), JSON.parse(init.body))),
  );
}
test("association files bind the exact team, paths, package and relation, including deployed JSON", () => {
  const read = (name) => JSON.parse(readFileSync(root + "public/.well-known/" + name, "utf8"));
  const apple = read("apple-app-site-association"),
    android = read("assetlinks.json");
  checkApple(apple);
  checkAndroid(android);
  for (const change of [{ paths: ["/*"] }, { appID: "AB12345678.au.com.popoutmarket" }]) {
    const copy = structuredClone(apple);
    Object.assign(copy.applinks.details[0], change);
    assert.throws(() => checkApple(copy));
  }
  for (const change of [
    { relation: [] },
    { target: { ...android[0].target, sha256_cert_fingerprints: [] } },
    { target: { ...android[0].target, package_name: "another" } },
  ])
    assert.throws(() => checkAndroid([{ ...android[0], ...change }]));
  const other = structuredClone(android);
  other[0].target.sha256_cert_fingerprints = ["00:".repeat(31) + "00"];
  assert.throws(() => checkDeployed(android, other));
});
test("only one supported address and an exact positive safe integer can open a page", async (t) => {
  const row = { kind: "listing", target_id: "12" };
  assert.deepEqual(parseShareTarget([row]), { kind: "listing", id: 12 });
  for (const value of [
    null,
    row,
    [],
    [row, row],
    [{ ...row, kind: "unknown" }],
    ...[true, "1e3", "01", 0, -1, 1.1, Number.MAX_SAFE_INTEGER + 1].map((target_id) => [
      { ...row, target_id },
    ]),
  ])
    assert.equal(parseShareTarget(value), null);
  const calls = [];
  fixture(t, (rpc) => {
    calls.push(rpc);
    return [row, row];
  });
  assert.equal(await resolveSharedListingId(token), null);
  assert.equal(await fetchSharePreview(token), null);
  assert.deepEqual(calls, ["resolve_share_link", "resolve_share_link"]);
});
test("downstream preview failures degrade to the generic card after successful resolution", async (t) => {
  let kind = "listing";
  const calls = [];
  fixture(t, (rpc) => {
    calls.push(rpc);
    return rpc === "resolve_share_link" ? [{ kind, target_id: 1 }] : [{ title: 42 }];
  });
  assert.equal(await fetchSharePreview(token), null);
  kind = "community_post";
  assert.equal(await fetchSharePreview(token), null);
  assert.deepEqual(calls, [
    "resolve_share_link",
    "get_share_preview",
    "resolve_share_link",
    "get_community_share_preview",
  ]);
});
test("public seller projection excludes extra account and item fields, stale and absent sellers", async (t) => {
  const item = { id: 1, title: "Chair", seller_id: "HIDDEN", thumbnail_path: null };
  let value = {
    public_id: "public",
    nickname: "Test",
    email: "HIDDEN",
    photo_path: null,
    available: [item],
    sold: [{ ...item, sold_at: "2026-12-01" }],
    housing: [],
  };
  fixture(t, () => value);
  const seller = await getPublicSeller("public");
  assert.equal(seller.available[0].title, "Chair");
  assert.equal(seller.sold[0].sold_at, "2026-12-01");
  assert.doesNotMatch(JSON.stringify(seller), /HIDDEN/);
  assert.equal(await getPublicSeller("other"), null);
  value = null;
  assert.equal(await getPublicSeller("public"), null);
});
test("contact rejects malformed input, respects quota and escapes content without real mail", async (t) => {
  const sent = [];
  t.mock.method(nodemailer, "createTransport", () => ({
    sendMail: async (options) => {
      sent.push(options);
      if (options.subject.endsWith("fail")) throw Error("PRIVATE");
    },
  }));
  const log = t.mock.method(console, "error", () => {});
  Object.assign(process.env, {
    SMTP_HOST: "smtp.invalid",
    SMTP_PORT: "465",
    SMTP_USER: "qa",
    SMTP_PASS: "invalid",
    SMTP_FROM: "qa@example.invalid",
    CONTACT_RECEIVER_EMAIL: "qa@example.invalid",
  });
  let ip = 0;
  const request = (body, client = ++ip) =>
    POST(
      new Request("https://example.invalid/api/contact", {
        method: "POST",
        headers: { "x-forwarded-for": "192.0.2." + client },
        body: JSON.stringify(body),
      }),
    );
  const valid = { title: "Question", main: "<tag>\n&", email: FOOTER_CONTACT_EMAIL, locale: "ko" };
  for (const body of [
    null,
    { main: [] },
    { title: 12 },
    { title: " " },
    { email: [] },
    { email: "x" },
    { locale: "other" },
    { locale: {} },
    { main: {} },
    { title: "x\ny" },
    { main: "x".repeat(4001) },
    { title: "x".repeat(141) },
  ])
    assert.equal((await request(body === null ? body : { ...valid, ...body })).status, 400);
  assert.equal(sent.length, 0);
  for (const { code } of LOCALES)
    assert.equal((await request({ ...valid, locale: code })).status, 200);
  assert.match(sent[0].html, /&lt;tag&gt;<br \/>&amp;/);
  assert.equal(sent[0].to, "qa@example.invalid");
  assert.equal(
    (await request({ ...valid, title: "x".repeat(140), main: "y".repeat(4000) })).status,
    200,
  );
  const failure = await request({ ...valid, title: "fail" });
  assert.equal(failure.status, 502);
  assert.deepEqual(await failure.json(), { ok: false });
  assert.deepEqual(
    log.mock.calls.map((x) => x.arguments),
    [["[contact] sendMail failed"]],
  );
  for (let i = 0; i < 5; i++) assert.equal((await request({}, 200)).status, 400);
  const limited = await request(valid, 200);
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get("Retry-After")) > 0);
  assert.equal(sent.length, 10);
});

test("sitemap uses unique localized public routes, including four authored grocery translations", () => {
  const paths = load("../app/sitemap.ts")
    .default()
    .map((entry) => new URL(entry.url).pathname);
  const langs = ["en", "ko", "zh-cn", "zh-tw", "ja", "fr", "vi", "es"];
  assert.equal(new Set(paths).size, paths.length);
  for (const path of paths) {
    const [, lang, ...parts] = path.split("/");
    assert.ok(langs.includes(lang));
    assert.doesNotMatch(
      parts.join("/"),
      /^(?:admin-super|api|l|u|delete-account|market\/p|housing\/[^/]+)(?:\/|$)/,
    );
  }
  const set = new Set(paths);
  for (const lang of langs) {
    for (const route of [
      "",
      "/terms",
      "/privacy",
      "/child-safety",
      "/faq",
      "/contact",
      "/why-popout",
      "/help/no-show-bond",
      "/rules",
    ]) {
      assert.ok(set.has("/" + lang + route), "missing sitemap URL /" + lang + route);
    }
    assert.equal(
      set.has("/" + lang + "/melbourne-cbd-asian-grocery-guide"),
      ["en", "ko", "zh-cn", "zh-tw"].includes(lang),
    );
  }
});
