import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
const config = await load.import("../next.config.ts", { default: true });
const robots = await load.import("../app/robots.ts", { default: true });
const { NextRequest } = load("next/server");
const { middleware } = load("../middleware.ts");

test("only the exact Baidu file and its clean URL bypass language routing with a body", async (t) => {
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  process.env = { ...original, ...config.env };
  const assets = new URL("../public/", import.meta.url);
  const files = readdirSync(assets);
  const baidu = files.filter((name) => name.startsWith("baidu_verify_") && name.endsWith(".html"));
  assert.equal(baidu.length, 1);
  const expected = readFileSync(new URL(baidu[0], assets));
  const stem = baidu[0].slice(0, -5);
  const request = (name, method = "GET") =>
    middleware(
      new NextRequest("https://example.org/" + name, {
        method,
        headers: { cookie: "popout_locale=es", "accept-language": "ko" },
      }),
    );

  for (const name of [baidu[0], stem]) {
    for (const method of ["GET", "HEAD"]) {
      const response = request(name, method);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/);
      assert.equal(response.headers.has("location"), false);
      assert.equal(response.headers.has("set-cookie"), false);
      const bytes = Buffer.from(await response.arrayBuffer());
      assert.ok(method === "HEAD" ? bytes.length === 0 : bytes.equals(expected));
    }
  }
  for (const name of ["faq", stem + "-other"]) {
    const response = request(name);
    assert.equal(response.status, 308);
    assert.ok(new URL(response.headers.get("location")).pathname === "/es/" + name);
  }
  const naver = files.find((name) => /^naver.*\.html$/.test(name));
  assert.ok(naver);
  for (const name of [naver, "BingSiteAuth.xml"]) {
    assert.equal(request(name).headers.get("x-middleware-next"), "1");
  }
});

test("only production and its isolated Lighthouse audit allow indexing", async (t) => {
  const original = process.env;
  t.after(() => {
    process.env = original;
  });
  for (const [actions, audit, netlify] of [
    ["true", "production", false],
    ["true", "", false],
    ["", "production", false],
    ["true", "production", true],
  ]) {
    process.env = { ...original, GITHUB_ACTIONS: actions, LIGHTHOUSE_CRAWL_POLICY: audit };
    if (netlify) process.env.NETLIFY = "true";
    else delete process.env.NETLIFY;

    for (const context of [
      undefined,
      "dev",
      "deploy-preview",
      "branch-deploy",
      "unexpected",
      "production",
    ]) {
      if (context === undefined) delete process.env.CONTEXT;
      else process.env.CONTEXT = context;

      const routes = await config.headers();
      const header = routes
        .find((route) => route.source === "/:path*")
        ?.headers.find(({ key }) => key.toLowerCase() === "x-robots-tag");
      const policy = robots();
      if (
        context === "production" ||
        (context === undefined && actions === "true" && audit === "production" && !netlify)
      ) {
        assert.equal(header, undefined);
        assert.equal(policy.rules.find((rule) => rule.userAgent === "*")?.allow, "/");
        assert.ok(policy.sitemap);
      } else {
        assert.equal(header?.value, "noindex, nofollow");
        assert.deepEqual(policy, { rules: { userAgent: "*", disallow: "/" } });
      }
    }
  }
});
