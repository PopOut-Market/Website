import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { api, id, request, server } from "./admin-fixtures.mjs";

const { GET, POST } = api("trust/[operation]");
function read(operation, q = "") {
  return GET(request("trust/" + operation + "?" + q), { params: Promise.resolve({ operation }) });
}
function write(operation, body) {
  return POST(request("trust/" + operation, { method: "POST", body }), {
    params: Promise.resolve({ operation }),
  });
}
const key = "synthetic",
  thread = "00000000-0000-4000-8000-000000000004";
test("handbook source digest covers ordered headings and paragraphs", async (t) => {
  server(t, () => assert.fail());
  const guide = await (await read("handbook")).json();
  const text = [
    "# " + guide.title,
    ...guide.sections.map((s) => ["## " + s.title, ...s.paragraphs].join("\n\n")),
  ].join("\n\n");
  assert.equal(guide.sourceSha256, createHash("sha256").update(text).digest("hex"));
});
for (const operation of ["cases", "messages", "history", "user", "monitor", "detail", "handbook"]) {
  test(operation + " rejects inactive operators before data access", async (t) => {
    const state = server(t, () => assert.fail());
    state.profile.is_banned = true;
    assert.equal((await read(operation)).status, 403);
    assert.deepEqual(state.calls, []);
  });
}

test("malformed and overflowing pages, unknown fields and invalid conversation IDs stop before RPC", async (t) => {
  const state = server(t, () => assert.fail());
  for (const query of [
    "offset=-1",
    "offset=1e2",
    "offset=0.0",
    "offset=2147483648",
    "offset=",
    "actor=other",
  ])
    assert.equal((await read("history", "subject=" + id + "&" + query)).status, 400);
  assert.equal((await read("messages", "case=x&thread=bad")).status, 400);
  assert.deepEqual(state.calls, []);
});

for (const mode of ["case", "member"]) {
  for (const partial of [true, false])
    test(
      mode + " signs only in-room image rows, incomplete results fail closed " + partial,
      async (t) => {
        const path = thread + "/qa.webp";
        const rows = [
          path,
          id + "/qa.webp",
          thread + "/../qa.webp",
          thread + "/%2e%2e/qa.webp",
          thread + "/a?token=x",
          path,
        ].map((image_path, i) => ({
          image_path,
          message_type: i === 5 ? "text" : "image",
          sender_only: true,
        }));
        let signed = 0;
        server(t, async (target, q, req) => {
          if (target === "conversations") {
            assert.equal(q.get("id"), "eq." + thread);
            assert.match(q.get("or"), new RegExp(id));
            return Response.json([{ id: thread }]);
          }
          if (target === "messages" || target === "admin_get_trust_case_messages") {
            if (mode === "case")
              assert.deepEqual(await req.json(), {
                p_actor: id,
                p_case: key,
                p_thread: thread,
                p_offset: 50,
              });
            else assert.equal(q.get("conversation_id"), "eq." + thread);
            return Response.json(rows);
          }
          assert.equal(target, "chat_images");
          const body = await req.json();
          assert.deepEqual(body.paths, [path]);
          assert.equal(body.expiresIn, 60);
          signed++;
          return Response.json(partial ? [] : [{ path, signedURL: "/signed/qa" }]);
        });
        const res =
          mode === "case"
            ? await read("messages", "case=" + key + "&thread=" + thread + "&offset=50")
            : await api("trust-chats").GET(
                request("trust-chats?subject=" + id + "&thread=" + thread),
              );
        assert.equal(signed, 1);
        assert.equal(res.status, partial ? 502 : 200);
        if (!partial) {
          const items = await res.json();
          assert.ok(items.every((x) => !("image_path" in x)));
          assert.ok(items[0].photo.endsWith("/signed/qa"));
          assert.ok(items.slice(1).every((x) => x.photo === null));
          assert.equal(items[0].sender_only, true);
          assert.equal(res.headers.get("cache-control"), "private, no-store");
        }
      },
    );
}

test("DB diagnostics do not reach the operator", async (t) => {
  server(t, () => Response.json({ message: "private constraint details" }, { status: 400 }));
  const res = await read("user", "subject=" + id);
  assert.equal(res.status, 500);
  assert.doesNotMatch(await res.text(), /private constraint/);
});

// No network. Use the allowed project origin so the write gate is exercised.
function writes(t, reply) {
  const url = "https://yywerlbmbhckfvfoyfif.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_URL = url;
  process.env.NEXT_PUBLIC_TRUST_ENV = "staging";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "fake";
  delete process.env.EXPO_PUBLIC_SUPABASE_URL;
  const calls = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init),
      u = new URL(req.url);
    assert.equal(u.origin, url);
    if (u.pathname === "/auth/v1/user") return Response.json({ id });
    if (u.pathname.endsWith("/reward_admins")) return Response.json([{ user_id: id }]);
    if (u.pathname.endsWith("/profiles"))
      return Response.json([{ id, is_banned: false, is_deleted: false }]);
    calls.push([u.pathname.split("/").pop(), await req.json()]);
    return reply();
  });
  return calls;
}
test("only supported decisions, account actions and reasons reach RPCs", async (t) => {
  const calls = writes(t, () => Response.json({ changed: true }));
  const common = { case: key, outcome: "confirmed", version: "v" };
  for (const [op, body] of [
    ["void", { verdict: id }],
    ["account", { subject: id, action: "unban" }],
    ["decide", common],
    ["judge", { ...common, tag: "late_cancel" }],
    ["payment", { case: key, request: id, action: "dispute_review" }],
  ]) {
    for (const reason of [" ", "🟡".repeat(1001)])
      assert.equal((await write(op, { ...body, reason })).status, 400);
    const reason = "🟡".repeat(1000);
    assert.equal((await write(op, { ...body, reason: " " + reason + " " })).status, 200);
    assert.equal(calls.at(-1)[1].p_reason, reason);
    assert.equal(calls.at(-1)[1].p_actor, id);
  }
  for (const [op, body] of [
    ["rule", { verdict: id, action: "unban" }],
    ["account", { subject: id, action: "warn", reason: "a" }],
    ["decide", { ...common, outcome: "ignore" }],
    ["judge", { ...common, outcome: "dismiss", tag: "no_show" }],
  ])
    assert.equal((await write(op, body)).status, 400);
  assert.equal(calls.length, 5);
});
test("conflicting outcomes prompt a reload, unknown errors stay private", async (t) => {
  let message = "Case has already been judged";
  writes(t, () => Response.json({ message }, { status: 400 }));
  const save = () =>
    write("decide", { case: key, version: "v", outcome: "confirmed", reason: "test" });
  let r = await save();
  assert.equal(r.status, 409);
  assert.equal((await r.json()).error, "Case changed. Reload before deciding.");
  message = "private diagnostic";
  r = await save();
  assert.doesNotMatch(await r.text(), /private diagnostic/);
});

test("PostgreSQL UUID text is canonical even for mixed-case requests", async (t) => {
  const lower = "aaaabbbb-1111-4111-8111-111111111111";
  const path = lower + "/qa.webp";
  server(t, async (target, q, req) => {
    if (target === "admin_get_trust_case_messages")
      return Response.json([{ image_path: path, message_type: "image" }]);
    assert.equal(target, "chat_images");
    assert.deepEqual((await req.json()).paths, [path]);
    return Response.json([{ path, signedURL: "/signed/qa" }]);
  });
  const r = await read("messages", "case=" + key + "&thread=" + lower.toUpperCase());
  assert.equal(r.status, 200);
  assert.ok((await r.json())[0].photo.endsWith("/signed/qa"));
});
