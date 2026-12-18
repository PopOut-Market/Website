import { test } from "node:test";
import assert from "node:assert/strict";
import { api, request, server } from "./admin-fixtures.mjs";
const get = () => api("feedback").GET(request("feedback"));
test("feedback counts use a UTC day, latest 200 have deterministic order and optional attribution", async (t) => {
  const times = [];
  server(t, (table, q, req) => {
    if (table === "profiles") return Response.json([{ id: "writer", nickname: "Sam" }]);
    assert.equal(table, "user_feedback");
    if (req.method === "HEAD") {
      times.push(...q.getAll("created_at"));
      return new Response(null, {
        headers: { "content-range": q.has("created_at") ? "0-1/2" : "0-199/300" },
      });
    }
    assert.equal(q.get("limit"), "200");
    assert.equal(q.get("order"), "created_at.desc,id.desc");
    return Response.json([
      { user_id: "writer", body: "text", os_name: "Android", locale: "ko" },
      { user_id: null, body: "old" },
    ]);
  });
  const res = await get();
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.deepEqual([data.total, data.today], [300, 2]);
  assert.deepEqual(
    data.rows.map((r) => r.nickname),
    ["Sam", "Unknown"],
  );
  assert.ok(data.rows.every((r) => !("user_id" in r)));
  assert.equal(data.rows[0].os_name, "Android");
  assert.equal(data.rows[0].content, "text");
  assert.equal(data.rows[0].locale, "ko");
  assert.ok(
    times[0].startsWith("gte.") &&
      times[0].endsWith("T00:00:00.000Z") &&
      times[1].startsWith("lt."),
  );
  assert.equal(Date.parse(times[1].slice(3)) - Date.parse(times[0].slice(4)), 86400000);
});
for (const cause of ["missing count", "body", "profile"])
  test("feedback hides internals on " + cause, async (t) => {
    server(t, (table, q, req) => {
      if (req.method === "HEAD")
        return new Response(null, {
          headers: cause === "missing count" ? {} : { "content-range": "0-0/1" },
        });
      if (table === "profiles" || cause === "body")
        return Response.json({ message: "private feedback" }, { status: 400 });
      return Response.json([{ user_id: "writer", body: "private feedback" }]);
    });
    const res = await get();
    assert.equal(res.status, 500);
    assert.doesNotMatch(await res.text(), /private feedback/);
  });
