import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
const config = await load.import("../next.config.ts", { default: true });
const robots = await load.import("../app/robots.ts", { default: true });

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
