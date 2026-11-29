"use client";

import { useEffect, useState } from "react";
import { adminApiFetch } from "@/lib/supabase/admin-fetch";

type Account = { phone: string; received: number | null };

export default function AccountInbox() {
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const ac = new AbortController();
    async function load() {
      try {
        const res = await adminApiFetch("/api/admin/account-inbox", {
          cache: "no-store",
          signal: ac.signal,
        });
        if (!res.ok) throw new Error();
        const result = await res.json();
        if (!ac.signal.aborted) setAccounts(result.accounts);
      } catch {
        if (!ac.signal.aborted) setError(true);
      } finally {
        if (!ac.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => ac.abort();
  }, [attempt]);

  return (
    <section className="max-w-3xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">Account inbox</h1>
        <button
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
          disabled={loading}
          onClick={() => {
            setLoading(true);
            setError(false);
            setAttempt((n) => n + 1);
          }}
        >
          Refresh
        </button>
      </div>
      {loading ? (
        <p role="status">Loading received messages…</p>
      ) : error ? (
        <p role="alert">Could not load message counts. Try refreshing.</p>
      ) : (
        accounts && (
          <>
            <p className="text-sm text-slate-600">
              {accounts.filter((a) => (a.received ?? 0) > 0).length} of {accounts.length} numbers
              have received chat messages.
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-left">
                      Account number
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Received messages
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map(({ phone, received }) => (
                    <tr key={phone} className="border-t border-slate-100">
                      <th scope="row" className="px-4 py-2 text-left font-medium tabular-nums">
                        {phone.match(/.{3}/g)?.join(" ")}
                      </th>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {received === null ? "No account" : received.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      )}
    </section>
  );
}
