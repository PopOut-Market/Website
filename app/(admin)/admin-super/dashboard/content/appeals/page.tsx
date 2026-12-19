"use client";
import { FilterPills } from "@/components/admin/filter-pills";
import { useEffect, useState } from "react";
import { ListingAppealCard, type Appeal } from "@/components/admin/listing-appeal-card";
import { CommunityAppealCard } from "@/components/admin/content-review/appeals-queue";
import { type CommunityAppealRow, ACCESS_ENDED_MESSAGE } from "@/lib/supabase/admin-content-review";
import { allPages } from "@/lib/supabase/admin-queue-pages";

type Row =
  | { type: "Community"; data: CommunityAppealRow; date: string }
  | { type: "Housing" | "Secondhand"; data: Appeal; date: string };
export default function Appeals() {
  const [rows, set] = useState<Row[]>([]),
    [filter, choose] = useState("All"),
    [err, fail] = useState(""),
    [message, flash] = useState(""),
    [open, expand] = useState(""),
    [loading, load] = useState(true);
  useEffect(() => {
    let live = true;
    Promise.all([
      allPages<Appeal>("admin_list_appeals"),
      allPages<Appeal>("admin_list_housing_appeals"),
      allPages<CommunityAppealRow>("admin_list_community_appeals"),
    ])
      .then(([s, h, c]) => {
        const list: Row[] = [
          ...s.map((data): Row => ({ type: "Secondhand", data, date: data.appealed_at ?? "" })),
          ...h.map((data): Row => ({ type: "Housing", data, date: data.appealed_at ?? "" })),
          ...c.map((data): Row => ({ type: "Community", data, date: data.created_at ?? "" })),
        ];
        if (live) set(list.sort((a, b) => Date.parse(a.date) - Date.parse(b.date)));
      })
      .catch((e) => {
        if (live) fail(e.message);
      })
      .finally(() => {
        if (live) load(false);
      });
    return () => {
      live = false;
    };
  }, []);
  const shown = rows.filter((r) => filter === "All" || filter === r.type);
  function denied() {
    set([]);
    fail(ACCESS_ENDED_MESSAGE);
  }
  return (
    <section className="space-y-4">
      <FilterPills
        label="Appeal type"
        options={{
          All: "All",
          Secondhand: "Secondhand",
          Housing: "Rooms",
          Community: "Community",
        }}
        value={filter}
        onChange={choose}
      />
      {err && <p role="alert">{err}</p>}
      {message && <p role="status">{message}</p>}
      {loading ? "Loading appeals…" : !err && !shown.length ? "None yet" : null}
      {shown.map((r) => {
        const key = r.type + r.data.appeal_id;
        function done(text: string) {
          set((prev) => prev.filter((x) => x !== r));
          flash(text);
        }
        return (
          <div key={key}>
            <p className="text-xs font-semibold">{r.type === "Housing" ? "Rooms" : r.type}</p>
            {r.type === "Community" ? (
              <CommunityAppealCard
                row={r.data}
                onAccessEnded={denied}
                onResolved={(_id, _tone, text) => done(text)}
              />
            ) : (
              <ListingAppealCard
                appeal={r.data}
                isOpen={open === key}
                onToggle={() => expand(key === open ? "" : key)}
                onUnauthorized={denied}
                onResolved={(_id, text) => done(text)}
              />
            )}
          </div>
        );
      })}
    </section>
  );
}
