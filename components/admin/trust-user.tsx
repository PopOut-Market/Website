"use client";
import { ReasonChips } from "@/components/admin/reason-chip";
import { useEffect, useState } from "react";
import {
  button,
  panel,
  trustRead,
  trustWrite,
  trustWritable,
  fmt,
  type Party,
  type Change,
  type CaseRow,
  type CaseDetail,
} from "@/lib/supabase/admin-trust";
import { adminApiFetch } from "@/lib/supabase/admin-fetch";
import { ChangeTable } from "./trust-monitor";
import { CaseView } from "./trust-cases";

function UserChats({ id }: { id: string }) {
  const [thread, open] = useState(""),
    [offset, page] = useState(0),
    [rows, set] = useState<
      {
        id: string;
        sender_id?: string;
        nickname?: string;
        content?: string;
        photo?: string;
        created_at: string;
      }[]
    >([]),
    [err, fail] = useState("");
  useEffect(() => {
    const a = new AbortController();
    set([]);
    fail("");
    const q = new URLSearchParams({ subject: id, offset: String(offset) });
    if (thread) q.set("thread", thread);
    adminApiFetch("/api/admin/trust-chats?" + q, { signal: a.signal })
      .then(async (res) => {
        if (!res.ok) throw Error("Unable to load chat");
        const r = await res.json();
        if (!a.signal.aborted) set(r);
      })
      .catch((e) => {
        if (!a.signal.aborted) fail(e.message);
      });
    return () => a.abort();
  }, [id, thread, offset]);
  return (
    <section className={panel}>
      {thread && (
        <button
          className={button}
          onClick={() => {
            open("");
            page(0);
          }}
        >
          All chats
        </button>
      )}
      {err ||
        rows.map((r) =>
          thread ? (
            <div
              key={r.id}
              className={
                "w-fit max-w-[85%] rounded-xl px-3 py-2 text-sm " +
                (!r.sender_id
                  ? "mx-auto"
                  : r.sender_id === id
                    ? "ml-auto bg-blue-50"
                    : "mr-auto bg-slate-100")
              }
            >
              <strong>{r.nickname || (r.sender_id ? "Unknown user" : "System")}</strong> ·{" "}
              {fmt(r.created_at)} ·{" "}
              {r.photo ? (
                <a href={r.photo} target="_blank" rel="noreferrer">
                  View photo
                </a>
              ) : (
                r.content
              )}
            </div>
          ) : (
            <button
              className={button}
              key={r.id}
              onClick={() => {
                open(r.id);
                page(0);
              }}
            >
              Chat · {fmt(r.created_at)}
            </button>
          ),
        )}
      <div>
        <button className={button} disabled={!offset} onClick={() => page(offset - 50)}>
          Previous
        </button>
        <button className={button} disabled={rows.length < 50} onClick={() => page(offset + 50)}>
          Next
        </button>
      </div>
    </section>
  );
}
export function TrustUser({ id, fromCase }: { id: string; fromCase?: string }) {
  const [drafts] = useState(() => new Map<string, string>());
  const [p, set] = useState<(Party & { cases: (CaseRow & { direction: string })[] }) | null>(null),
    [history, show] = useState<Change[]>([]),
    [offset, page] = useState(0),
    [rev, reload] = useState(0),
    [err, fail] = useState(""),
    [reason, note] = useState(""),
    [confirm, arm] = useState(false),
    [busy, lock] = useState(false),
    [chat, open] = useState(false),
    [selected, choose] = useState("");
  useEffect(() => {
    const a = new AbortController();
    fail("");
    Promise.all([
      trustRead<Party & { cases: (CaseRow & { direction: string })[] }>(
        "user",
        { subject: id },
        a.signal,
      ),
      trustRead<Change[]>("history", { subject: id, offset: String(offset) }, a.signal),
    ])
      .then(([u, h]) => {
        if (!a.signal.aborted) {
          set(u);
          show(h);
        }
      })
      .catch((e) => {
        if (!a.signal.aborted) {
          set(null);
          fail(e.message);
        }
      });
    return () => a.abort();
  }, [id, rev, offset]);
  async function act() {
    if (!p || busy) return;
    lock(true);
    try {
      await trustWrite("account", { subject: id, action: p.banned ? "unban" : "ban", reason });
      if (fromCase) {
        const c = await trustRead<CaseDetail>("detail", { case: fromCase });
        if (c.subject?.id === id && c.state === "waiting" && !c.tag)
          await trustWrite("decide", {
            case: fromCase,
            outcome: "account_action",
            version: c.version,
          });
      }
      arm(false);
      note("");
      reload(rev + 1);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Action failed");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="space-y-4">
      {err && <p role="alert">{err}</p>}
      {p && p.id === id && (
        <>
          <section className={panel}>
            <h2>
              {p.nickname} · Trust Meter {p.score}
            </h2>
            <p>
              {p.trades} {p.trades === 1 ? "trade" : "trades"} · Yellow card{" "}
              {p.warning_used ? "used" : "unused"} · {p.banned ? "Banned" : "Active"}
            </p>
            <button className={button} onClick={() => open(!chat)}>
              {chat ? "Close chats" : "Open chats"}
            </button>{" "}
            <button
              className={
                p.banned
                  ? button
                  : "rounded-lg bg-red-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-800"
              }
              disabled={!trustWritable}
              onClick={() => arm(!confirm)}
            >
              {p.banned ? "Unban" : "Ban"}
            </button>
            {confirm && (
              <div>
                <textarea
                  aria-label="Account action reason"
                  placeholder="Reason"
                  value={reason}
                  onChange={(e) => note(e.target.value)}
                />
                <button
                  className={
                    p.banned
                      ? button
                      : "rounded-lg bg-red-700 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                  }
                  disabled={!reason.trim() || busy}
                  onClick={act}
                >
                  Confirm {p.banned ? "unban" : "ban"}
                </button>
              </div>
            )}
          </section>
          {chat && <UserChats id={id} />}
          <section className={panel}>
            <h2>Ratings and reports</h2>
            {!p.cases.length && <p>None yet</p>}
            {p.cases.map((c) => (
              <button
                key={c.case_key}
                className="block rounded-lg bg-slate-50 px-3 py-2 text-left text-sm font-medium hover:bg-slate-100"
                onClick={() => choose(c.case_key)}
              >
                {c.direction} · {c.category} · <ReasonChips codes={c.reasons} source={c.case_key} />{" "}
                · {fmt(c.created_at)}
              </button>
            ))}
          </section>
          {selected && (
            <CaseView
              drafts={drafts}
              key={selected}
              caseKey={selected}
              onChange={() => reload(rev + 1)}
            />
          )}
          <section className={panel}>
            <h2>Trust Meter history</h2>
            <ChangeTable rows={history.map((h) => ({ ...h, nickname: p.nickname }))} />
            <button className={button} disabled={!offset} onClick={() => page(offset - 50)}>
              Previous
            </button>
            <button
              className={button}
              disabled={history.length < 50}
              onClick={() => page(offset + 50)}
            >
              Next
            </button>
          </section>
        </>
      )}
    </div>
  );
}
