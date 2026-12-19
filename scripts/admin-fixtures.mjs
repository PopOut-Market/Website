import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
});
export const api = (name) => load("../app/api/admin/" + name + "/route.ts");
export const id = "00000000-0000-4000-8000-000000000003";
export function request(path, { token = true, method = "GET", body, ip = "fixture" } = {}) {
  return new Request("https://app.invalid/api/admin/" + path, {
    method,
    headers: { "x-real-ip": ip, ...(token ? { authorization: "Bearer qa" } : {}) },
    body: JSON.stringify(body),
  });
}
export function server(t, respond) {
  process.env.EXPO_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "fake";
  const state = { member: true, profile: { id, is_deleted: false, is_banned: false }, calls: [] };
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init),
      url = new URL(req.url),
      target = url.pathname.split("/").pop();
    assert.equal(url.origin, "https://fixture.invalid");
    const q = url.searchParams;
    if (target === "user")
      return state.invalid
        ? Response.json({ message: "expired" }, { status: 401 })
        : Response.json({ id });
    if (target === "reward_admins") {
      assert.equal(q.get("user_id"), "eq." + id);
      return Response.json(state.member ? [{ user_id: id }] : []);
    }
    if (target === "profiles" && q.get("select") === "id,is_deleted,is_banned") {
      assert.equal(q.get("id"), "eq." + id);
      if (state.error) return Response.json({ message: "private" }, { status: 400 });
      return Response.json(state.profile ? [state.profile] : []);
    }
    state.calls.push(target);
    return respond(target, q, req);
  });
  return state;
}
