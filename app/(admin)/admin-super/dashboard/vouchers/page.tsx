"use client";

import { KpiCard } from "@/components/admin/kpi-card";
import { adminApiFetch } from "@/lib/supabase/admin-fetch";
import { useEffect, useState } from "react";

type ProductStat = {
  id: string;
  retailer: string;
  valueCents: number;
  coinCost: number;
  isActive: boolean;
  total: number;
  remaining: number;
  revealed: number;
};
type Recipient = { nickname: string; count: number; lastAt: string | null };
type Recent = { id: string; nickname: string; revealedAt: string | null; product: string };
type Data = {
  total: number;
  remaining: number;
  revealed: number;
  products: ProductStat[];
  recipients: Recipient[];
  recent: Recent[];
};

function fmt(iso: string | null): string {
  if (!iso) return "—";
  const t = new Date(iso).getTime();
  return Number.isFinite(t) ? new Date(t).toLocaleString() : "—";
}

function money(cents: number): string {
  return cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`;
}

export default function VouchersPage() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApiFetch("/api/admin/vouchers", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) {
          const j = await r.json().catch(() => null);
          setError(j?.error ?? `Request failed (${r.status}).`);
          return;
        }
        setData((await r.json()) as Data);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load."))
      .finally(() => setLoading(false));
  }, []);

  const products = data?.products ?? [];

  if (error)
    return (
      <p
        role="alert"
        className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-sm text-rose-700"
      >
        {error}
      </p>
    );
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Vouchers</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ready stock includes complete cards past their activation time. Total also includes
          waiting, replaced and void cards.
        </p>
      </div>

      {/* Overall roll-up across every product */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <KpiCard label="Ready stock" total={data?.remaining ?? 0} loading={loading} />
        <KpiCard label="Revealed" total={data?.revealed ?? 0} loading={loading} />
        <KpiCard label="Total" total={data?.total ?? 0} loading={loading} />
      </div>

      {/* Per-product breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold text-slate-900">By product</h2>
        {loading ? (
          <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 text-right font-medium">Ready stock</th>
                  <th className="pb-2 text-right font-medium">Revealed</th>
                  <th className="pb-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-slate-800">
                          {money(p.valueCents)} {p.retailer}
                        </span>
                        <span className="text-xs text-slate-400">{p.coinCost} coins</span>
                        {!p.isActive && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                            inactive
                          </span>
                        )}
                        {p.isActive && p.remaining === 0 && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700">
                            out of stock
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {p.remaining}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-slate-600">{p.revealed}</td>
                    <td className="py-2.5 text-right tabular-nums text-slate-600">{p.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-slate-400">No voucher products configured.</p>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Recipients · latest 500 reveals
          </h2>
          {loading ? (
            <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
          ) : data && data.recipients.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {data.recipients.map((r) => (
                <div key={r.nickname} className="flex items-center justify-between py-2">
                  <span className="text-sm font-medium text-slate-800">{r.nickname}</span>
                  <span className="text-sm text-slate-500">
                    {r.count} voucher{r.count === 1 ? "" : "s"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No vouchers revealed yet.</p>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">Recent reveals</h2>
          {loading ? (
            <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
          ) : data && data.recent.length > 0 ? (
            <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
              {data.recent.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-2 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-sm font-medium text-slate-700">
                      {r.nickname}
                    </span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                      {r.product}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{fmt(r.revealedAt)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No reveals yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
