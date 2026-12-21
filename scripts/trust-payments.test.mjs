import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Isolated node:test process. All requests below terminate at the fetch double.
globalThis.React = React;
const project = "https://yywerlbmbhckfvfoyfif.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_URL = project;
process.env.NEXT_PUBLIC_TRUST_ENV = "staging";
process.env.SUPABASE_SERVICE_ROLE_KEY = "fixture";
process.env.STRIPE_SECRET_KEY = "pk_test_fixture";
delete process.env.EXPO_PUBLIC_SUPABASE_URL;
const load = createJiti(import.meta.url, {
  alias: { "@": fileURLToPath(new URL("../", import.meta.url)) },
  jsx: true,
});
const { POST, GET } = load("../app/api/admin/trust/[operation]/route.ts");
const { canCharge, VoidedPayment, StripePaymentLink, BondStatus } = load(
  "../components/admin/trust-case-bond.tsx",
);
const at = (ms) => new Date(Date.UTC(2026, 11, 17, 5) + ms).toISOString();
const now = Date.parse(at(0));
const bond = {
  state: "reported",
  amount: 500,
  scheduled_at: at(0),
  deadline: at(600000),
  capture_before: at(900000),
};
const detail = {
  tag: "no_show",
  created_at: at(0),
  bond,
  subject: { id: "buyer" },
  no_show_record: { consent: [{ buyer_id: "buyer" }] },
};
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props));
for (const [name, changes, expected] of [
  ["confirmed responsibility still needs a live hold", {}, true],
  ["inside late cancellation window", { tag: "late_cancel", created_at: at(-7199999) }, true],
  ["free cutoff", { tag: "late_cancel", created_at: at(-7200000) }, false],
  ["last millisecond of report period", { created_at: at(86399999) }, true],
  ["report period closed", { created_at: at(86400000) }, false],
  ["operator deadline reached", { bond: { ...bond, deadline: at(0) } }, false],
  ["capture safety buffer reached", { bond: { ...bond, capture_before: at(300000) } }, false],
  ["missing capture deadline", { bond: { ...bond, capture_before: null } }, false],
  ["seller is the subject", { subject: { id: "seller" } }, false],
  ["not a no-show", { tag: "turned_up_late" }, false],
  ["sale dispute", { from_trade_dispute: true }, false],
  ["already collecting", { bond: { ...bond, state: "collecting" } }, false],
]) {
  test("bond collection preview · " + name, () => {
    assert.equal(canCharge({ ...detail, ...changes }, now), expected);
  });
}
test("deferred collection needs buyer evidence and an open decision window, never a hold", () => {
  const saved = { ...bond, deferred_charge: true, capture_before: null };
  const proof = {
    buyer_id: "buyer",
    terms_version: "6",
    consent_for: bond.scheduled_at,
    consent_text: "Agreed terms",
  };
  const page = { ...detail, bond: saved, no_show_record: { consent: [proof] } };
  for (const current of [saved, { ...bond, hybrid: true }]) {
    assert.equal(canCharge({ ...page, bond: current }, now), true);
    for (const stale of [
      { consent_for: at(60000) },
      { terms_version: "5" },
      { consent_text: null },
      { buyer_id: "other" },
    ]) {
      assert.equal(
        canCharge(
          { ...page, bond: current, no_show_record: { consent: [{ ...proof, ...stale }] } },
          now,
        ),
        false,
      );
    }
  }
  assert.equal(canCharge(page, now), true);
  assert.equal(canCharge({ ...page, no_show_record: null }, now), false);
  assert.equal(canCharge(page, now + 600000), false);
  assert.equal(canCharge({ ...page, bond: { ...saved, amount: 999 } }, now), false);
  const view = (extra) => render(BondStatus, { detail: { ...page, bond: { ...saved, ...extra } } });
  assert.match(view({}), /without a hold/);
  assert.doesNotMatch(view({}), /Held on/);
  const waiting = view({
    state: "collecting",
    awaiting_registration: true,
    registration_due: at(600000),
    seller_account: null,
    payment_intent_id: null,
  });
  assert.match(waiting, /Waiting for seller/);
  assert.match(waiting, /No payment collected/);
  assert.doesNotMatch(waiting, /Held on|Collection pending|Open payment in Stripe/);
  assert.equal(
    canCharge(
      { ...page, bond: { ...saved, state: "collecting", awaiting_registration: true } },
      now,
    ),
    false,
  );
  assert.match(
    view({ state: "not_charged", reason: "registration_expired" }),
    /expired. No charge/,
  );
});
test("bond review distinguishes a hold, pending release and a captured amount", () => {
  assert.match(render(BondStatus, { detail }), /not charged yet/);
  assert.match(render(BondStatus, { detail }), /insufficient, choose Unconfirmed/);
  const view = (status) => render(VoidedPayment, { detail, bond: { status, amount_cents: 500 } });
  assert.match(view("settlement_pending"), /Release in progress/);
  assert.match(view("manual_refund_review"), /Do not refund twice/);
  assert.doesNotMatch(view("settlement_pending"), /nothing was charged/);
});
test("Stripe links require mode, seller account and intent and preserve the account scope", () => {
  const link = (mode, intent = "pi_sample", account = "acct_sample") =>
    render(StripePaymentLink, {
      mode,
      bond: { payment_intent_id: intent, seller_account: account },
    });
  for (const [mode, prefix] of [
    ["test", "test/"],
    ["live", ""],
  ]) {
    const html = link(mode);
    assert.ok(
      html.includes(
        `href="https://dashboard.stripe.com/${prefix}connect/accounts/acct_sample/payments/pi_sample"`,
      ),
    );
    assert.match(html, /target="_blank" rel="noreferrer"/);
  }
  for (const html of [
    link(null),
    link("unknown"),
    link("test", null),
    link("test", "pi_sample", null),
    link("test", "pi_sample", "acct_x/../another"),
    link("live", "pi_x?key=1"),
    link("live", "pi_x_secret_other"),
    link("test", "ch_sample"),
    link("live", "pi_sample", "not_an_account"),
  ])
    assert.doesNotMatch(html, /href=/);
});

const input = {
  case: "case-a",
  request: "payment-a",
  reason: "Checked original ledger",
};
function route(operation, body, authorized = true) {
  const request = new Request("https://example.invalid?case=case-a", {
    headers: authorized ? { authorization: "Bearer fixture" } : {},
    ...(body ? { method: "POST", body: JSON.stringify(body) } : {}),
  });
  return (body ? POST : GET)(request, {
    params: Promise.resolve({ operation }),
  });
}
function backend(
  t,
  { member = true, status = 200, payments, message = "stale", expectedProject = project } = {},
) {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (request, init) => {
    const url = new URL(request.url ?? request);
    assert.equal(url.origin, expectedProject);
    if (url.pathname === "/auth/v1/user") return Response.json({ id: "operator" });
    if (url.pathname === "/rest/v1/profiles")
      return Response.json([{ id: "operator", is_banned: false, is_deleted: false }]);
    if (url.pathname === "/rest/v1/reward_admins")
      return Response.json(member ? [{ user_id: "operator" }] : []);
    calls.push([url.pathname, JSON.parse(init.body)]);
    if (url.pathname.endsWith("/admin_get_trust_case"))
      return Response.json({ case_key: input.case });
    if (status !== 200)
      return Response.json({ code: status === 403 ? "42501" : "P0001", message }, { status });
    if (payments !== undefined) return Response.json(payments);
    return Response.json([{ id: input.request, state: "paid", amount: 500 }]);
  });
  return calls;
}
test("case detail loads payment activity under the same verified actor without exposing the key", async (t) => {
  const calls = backend(t);
  const response = await route("detail");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await response.json(), {
    case_key: input.case,
    payments: [{ id: input.request, state: "paid", amount: 500 }],
    stripe_mode: "test",
  });
  assert.deepEqual(
    calls,
    ["admin_get_trust_case", "admin_onsite_case"].map((name) => [
      "/rest/v1/rpc/" + name,
      { p_actor: "operator", p_case: input.case },
    ]),
  );
});
// The case timeline imports Leaflet styles, which Node cannot load.
const require = createRequire(import.meta.url);
const css = require.resolve("leaflet/dist/leaflet.css");
require.cache[css] = { exports: {} };
const { CasePayments } = load("../components/admin/trust-cases.tsx");
delete require.cache[css];
const casePayments = (data) => render(CasePayments, { detail: data, reload: () => {} });
test("an inherited live secret cannot send staging reviewers to live payments", async (t) => {
  backend(t);
  const previous = process.env.STRIPE_PUBLISHABLE_KEY;
  try {
    process.env.STRIPE_SECRET_KEY = "rk_live_fixture";
    process.env.STRIPE_PUBLISHABLE_KEY = "pk_test_fixture";
    const d = await (await route("detail")).json();
    assert.equal(d.stripe_mode, null);
    assert.equal(d.payments[0].id, input.request);
    delete process.env.STRIPE_SECRET_KEY;
    assert.equal((await (await route("detail")).json()).stripe_mode, "test");
  } finally {
    process.env.STRIPE_SECRET_KEY = "pk_test_fixture";
    if (previous === undefined) delete process.env.STRIPE_PUBLISHABLE_KEY;
    else process.env.STRIPE_PUBLISHABLE_KEY = previous;
  }
});
test("the production project only exposes live Connect links", async (t) => {
  const production = "https://qyqshyezyxjkyjaiksim.supabase.co";
  backend(t, { expectedProject: production });
  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = production;
    process.env.NEXT_PUBLIC_TRUST_ENV = "production";
    process.env.STRIPE_SECRET_KEY = "rk_live_fixture";
    assert.equal((await (await route("detail")).json()).stripe_mode, "live");
    process.env.STRIPE_SECRET_KEY = "pk_test_fixture";
    assert.equal((await (await route("detail")).json()).stripe_mode, null);
  } finally {
    process.env.NEXT_PUBLIC_SUPABASE_URL = project;
    process.env.NEXT_PUBLIC_TRUST_ENV = "staging";
    process.env.STRIPE_SECRET_KEY = "pk_test_fixture";
  }
});
for (const options of [{ status: 403 }, { status: 500 }, { payments: null }, { payments: {} }]) {
  test(
    "unavailable payment data keeps the case and offers reload " + JSON.stringify(options),
    async (t) => {
      backend(t, options);
      const response = await route("detail");
      assert.equal(response.status, 200);
      const result = await response.json();
      assert.deepEqual(result, {
        case_key: input.case,
        payments: null,
        stripe_mode: "test",
      });
      const html = casePayments(result);
      assert.match(html, /role="alert".*Could not load payment history.*Reload case/);
      assert.doesNotMatch(html, /No payment requests|Log refund|Log dispute/);
    },
  );
}
test("successful empty ledger is distinct from a missing field on an older server", async (t) => {
  backend(t, { payments: [] });
  const result = await (await route("detail")).json();
  assert.deepEqual(result.payments, []);
  assert.match(casePayments(result), /No payment requests linked to this case/);
  assert.doesNotMatch(casePayments(result), /role="alert"|Reload case/);
  assert.match(casePayments({}), /Could not load payment history/);
});
test("payment review controls follow paid state and the unrefunded balance", () => {
  const display = (state, refunded) =>
    casePayments({
      payments: [
        {
          id: "request",
          state,
          at: at(0),
          amount: 500,
          fee: null,
          net: null,
          refunded,
          reviews: [],
        },
      ],
    });
  for (const state of ["open", "checking", "capturing", "withdrawn"])
    assert.doesNotMatch(display(state, 0), /Payment review reason|Log refund|Log dispute/);
  for (const refunded of [0, 499, 500]) {
    const html = display("paid", refunded);
    assert.match(html, /Payment review reason.*Log refund review.*Log dispute review/);
    assert.equal(html.includes("Fully refunded"), refunded === 500);
  }
});
test("stale payment review is rejected as a conflict", async (t) => {
  backend(t, { status: 400, message: "PAYMENT_REVIEW_UNAVAILABLE" });
  const response = await route("payment", {
    ...input,
    action: "refund_review",
  });
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), {
    error: "PAYMENT_REVIEW_UNAVAILABLE",
  });
});
for (const action of ["refund_review", "dispute_review"]) {
  test(action + " only writes a scoped review through the admin RPC", async (t) => {
    const calls = backend(t);
    assert.equal((await route("payment", { ...input, action })).status, 200);
    assert.deepEqual(calls, [
      [
        "/rest/v1/rpc/admin_onsite_case",
        {
          p_actor: "operator",
          p_case: input.case,
          p_request: input.request,
          p_reason: input.reason,
          p_action: action,
        },
      ],
    ]);
  });
}
test("rejects missing session and non-member before loading the ledger", async (t) => {
  const calls = backend(t, { member: false });
  assert.equal((await route("payment", input, false)).status, 401);
  assert.equal((await route("payment", input)).status, 403);
  assert.deepEqual(calls, []);
});
test("invalid review data never reaches the payment RPC", async (t) => {
  const calls = backend(t);
  for (const patch of [
    { actor: "other" },
    { action: "view" },
    { action: "refund" },
    { request: "" },
    { case: "" },
    { reason: " " },
    { reason: "x".repeat(1001) },
    { amount: 50 },
  ])
    assert.equal(
      (await route("payment", { ...input, action: "refund_review", ...patch })).status,
      400,
    );
  assert.deepEqual(calls, []);
});
test("refused review hides database details and stale decisions require reload", async (t) => {
  backend(t, { status: 403 });
  const denied = await route("payment", { ...input, action: "dispute_review" });
  assert.equal(denied.status, 403);
  assert.deepEqual(await denied.json(), { error: "Admin access denied" });
  t.mock.restoreAll();
  const calls = backend(t, { status: 400 });
  const response = await route("judge", {
    case: input.case,
    tag: "late_cancel",
    reason: "  timeline  ",
    outcome: "confirmed",
    version: "old",
  });
  assert.equal(response.status, 409);
  assert.deepEqual(calls, [
    [
      "/rest/v1/rpc/admin_judge_incident",
      {
        p_actor: "operator",
        p_case: input.case,
        p_tag: "late_cancel",
        p_reason: "timeline",
        p_outcome: "confirmed",
        p_version: "old",
      },
    ],
  ]);
});

for (const state of ["waiting", "judged"]) {
  test("bond refund takes precedence over legacy review advice · " + state, () => {
    const view = (patch) =>
      render(VoidedPayment, {
        detail: { ...detail, state },
        bond: {
          status: "manual_refund_review",
          amount_cents: 500,
          refund: { refunded: 200, pending: 0, needs_review: false, checked_at: at(0), ...patch },
        },
      });
    assert.match(view({ status: "none", refunded: 0 }), /Not refunded/);
    const awaiting = view({ status: "pending", refunded: 0, pending: 500 });
    assert.match(awaiting, /No refund completed/);
    assert.match(awaiting, /Refund pending · A\$5.00/);
    assert.doesNotMatch(
      awaiting,
      />Refunded<|Partially refunded|Fully refunded|only the remaining balance/,
    );
    const action = view({ status: "pending", refunded: 0, pending: 500, needs_review: true });
    assert.match(action, /No refund completed/);
    assert.match(action, /Refund pending · A\$5.00/);
    assert.match(action, /Review the refund in Stripe/);
    const failed = view({ status: "review", refunded: 0, needs_review: true });
    assert.match(failed, /No refund completed/);
    assert.match(failed, /Review the refund in Stripe/);
    assert.doesNotMatch(failed, /Refund pending|only the remaining balance/);
    const full = view({ status: "full", refunded: 500 });
    assert.match(full, /Fully refunded.*A\$5.00 of A\$5.00/);
    assert.match(full, /No further refund is due/);
    assert.doesNotMatch(full, /Check the final verdict|Finish the review|nothing was charged/);
    const partial = view({ status: "partial" });
    assert.match(partial, /Partially refunded.*A\$2.00 of A\$5.00/);
    assert.match(partial, /only the remaining balance/);
    const pending = view({ status: "pending", pending: 300 });
    assert.match(pending, /Refund pending · A\$3.00/);
    assert.doesNotMatch(pending, /only the remaining balance|Fully refunded/);
    assert.match(view({ status: "review", needs_review: true }), /Review the refund in Stripe/);
  });
}

test("missing Stripe configuration keeps case history but never guesses a dashboard URL", async (t) => {
  const keys = [
    "STRIPE_SECRET_KEY",
    "STRIPE_PUBLISHABLE_KEY",
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
    "EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY",
  ];
  for (const key of keys) {
    const saved = process.env[key];
    t.after(() => {
      if (saved === undefined) delete process.env[key];
      else process.env[key] = saved;
    });
    delete process.env[key];
  }
  backend(t);
  const d = await (await route("detail")).json();
  assert.equal(d.stripe_mode, null);
  assert.equal(d.payments[0].id, input.request);
  const html = render(StripePaymentLink, {
    mode: d.stripe_mode,
    bond: { payment_intent_id: "pi_sample", seller_account: "acct_sample" },
  });
  assert.doesNotMatch(html, /href=/);
});
