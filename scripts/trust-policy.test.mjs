import assert from "node:assert/strict";
import { test } from "node:test";
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";

const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
const { POST } = load("../app/api/admin/trust/[operation]/route.ts");
const projects = {
  staging: "https://yywerlbmbhckfvfoyfif.supabase.co",
  production: "https://qyqshyezyxjkyjaiksim.supabase.co",
};
for (const [env, url] of Object.entries(projects)) {
  test(env + " checks project, token, membership and server-supplied actor", async (t) => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = url;
    process.env.NEXT_PUBLIC_TRUST_ENV = env;
    process.env.SUPABASE_SERVICE_ROLE_KEY = "fake";
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    let member = false;
    const calls = [];
    t.mock.method(globalThis, "fetch", async (input, init) => {
      const u = new URL(input.url ?? input);
      assert.equal(u.origin, url);
      calls.push(u.pathname);
      if (u.pathname === "/auth/v1/user") return Response.json({ id: "operator" });
      if (u.pathname === "/rest/v1/reward_admins")
        return Response.json(member ? [{ user_id: "operator" }] : []);
      assert.equal(u.pathname, "/rest/v1/rpc/admin_void_trust_verdict");
      assert.deepEqual(JSON.parse(init.body), {
        p_actor: "operator",
        p_verdict: "sample",
        p_reason: "test",
      });
      return Response.json({ ok: true });
    });
    const post = async (auth = true, extra = {}) =>
      (
        await POST(
          new Request("https://example.invalid", {
            method: "POST",
            headers: auth ? { authorization: "Bearer test" } : {},
            body: JSON.stringify({ verdict: "sample", reason: "test", ...extra }),
          }),
          { params: Promise.resolve({ operation: "void" }) },
        )
      ).status;
    assert.equal(await post(false), 401);
    assert.equal(await post(), 403);
    member = true;
    assert.equal(await post(true, { actor: "other" }), 400);
    assert.equal(await post(), 200);
    assert.equal(calls.filter((x) => x.includes("/rpc/")).length, 1);
    const before = calls.length;
    process.env.EXPO_PUBLIC_SUPABASE_URL =
      env === "staging" ? projects.production : projects.staging;
    assert.equal(await post(), 403);
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_TRUST_ENV = env === "staging" ? "production" : "staging";
    assert.equal(await post(), 403);
    assert.equal(calls.length, before);
  });
}
