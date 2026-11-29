import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { cities } from "@/lib/admin-city-activity";
import { loadCitySuburbs } from "@/lib/supabase/admin-city-suburbs";
import { fetchAllRows, type RangeableQuery } from "@/lib/supabase/admin-fetch-all";
import { requireAdmin } from "@/lib/supabase/admin-server-auth";

/**
 * Dashboard overview metrics, computed server-side with the service-role key
 * (behind requireAdmin). Service-role is required: a normal session hits RLS
 * and sees only its own row, which undercounts every aggregate.
 *
 * Posts: available count, status breakdown, per-day created count (last 7 days),
 * and the category + suburb split of currently-available posts (English names).
 * Users: active count (excludes deleted/banned) + suburb + app-language splits.
 */

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

function categoryLabel(row: { id: string | number; name: unknown; slug: string | null }): string {
  if (row.name && typeof row.name === "object") {
    return (row.name as Record<string, string>).en ?? row.slug ?? `#${row.id}`;
  }
  return (row.name as string | null) ?? row.slug ?? `#${row.id}`;
}

// Post statuses the UI knows how to colour. Anything outside this set is folded
// into an "(other)" bucket below so the breakdown still sums to the true total.
const POST_STATUSES = ["available", "sold", "deleted", "restricted"] as const;

/**
 * The Community tab's five topics, in the order the app lists them, with the
 * names the app actually shows. The database stores the slug; two of them do not
 * read as their label ("tips_deals" is shown as "Local deals", "general" as
 * "Local life"), so mapping here keeps the dashboard speaking the product's own
 * vocabulary rather than its column values.
 */
const COMMUNITY_TOPICS: { slug: string; label: string }[] = [
  { slug: "tips_deals", label: "Local deals" },
  { slug: "ask_locals", label: "Ask & News" },
  { slug: "general", label: "Local life" },
  { slug: "want_to_buy", label: "Looking to buy" },
  { slug: "other", label: "Other" },
];

async function readRows<T>(query: () => RangeableQuery) {
  const { data, error } = await fetchAllRows(query);
  if (error) throw new Error(error.message);
  return data as T[];
}

type DashboardPost = {
  id: number;
  suburb_id: number | null;
  created_at: string;
  status: string | null;
  category_id: number | null;
  batch_id: string | null;
  price_cents: number | null;
  last_price_cents: number | null;
};
type DashboardUser = {
  id: string;
  verified_suburb_id: number | null;
  created_at: string;
  language: string | null;
  is_deleted: boolean | null;
  is_banned: boolean | null;
  deleted_at: string | null;
};

export async function GET(req: Request) {
  const gate = await requireAdmin(req);
  if (gate instanceof NextResponse) return gate;

  const supabaseUrl = env("EXPO_PUBLIC_SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL");
  const serviceRoleKey = env("SUPABASE_SERVICE_ROLE_KEY") || env("SUPABASE_SECRET_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json(
      {
        error:
          "Missing server key. Set SUPABASE_SERVICE_ROLE_KEY in .env (Supabase > Settings > API).",
      },
      { status: 500 },
    );
  }

  const sb = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Last 7 calendar days (UTC), oldest first.
  const dayKeys: string[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    dayKeys.push(d.toISOString().slice(0, 10));
  }
  const windowStartISO = `${dayKeys[0]}T00:00:00.000Z`;

  // Rolling weekly buckets: 8 seven-day windows ending today (UTC), oldest first.
  // The oldest window's first day sets the fetch window for the per-week series.
  const DAY_MS = 86_400_000;
  const WEEK_COUNT = 8;
  const todayUTCms = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const weekStarts: number[] = [];
  for (let k = WEEK_COUNT - 1; k >= 0; k--) {
    weekStarts.push(todayUTCms - (k * 7 + 6) * DAY_MS);
  }
  const windowStartMs = Date.parse(windowStartISO);
  const weekLabels = weekStarts.map((ms) => new Date(ms).toISOString().slice(5, 10));

  try {
    const city = new URL(req.url).searchParams.get("city");
    if (city !== null && city !== "Unassigned" && !cities.some((c) => c === city)) {
      return NextResponse.json({ error: "Unknown dashboard city" }, { status: 400 });
    }
    const [suburbs, allPosts, allUsers, allCommunity, categoryRows, salesRows, priceDropRows] =
      await Promise.all([
        loadCitySuburbs(sb),
        readRows<DashboardPost>(() =>
          sb
            .from("posts")
            .select(
              "id,suburb_id,created_at,status,category_id,batch_id,price_cents,last_price_cents",
            )
            .order("id"),
        ),
        readRows<DashboardUser>(() =>
          sb
            .from("profiles")
            .select("id,verified_suburb_id,created_at,language,is_deleted,is_banned,deleted_at")
            .order("id"),
        ),
        readRows<{
          anchor_suburb_id: number | null;
          topic: string;
          restricted_at: string | null;
          replies: { count: number }[];
        }>(() =>
          sb
            .from("community_posts")
            .select(
              "anchor_suburb_id,topic,restricted_at,replies:community_post_replies!post_id(count)",
            )
            .order("id"),
        ),
        readRows<{ id: number; name: unknown; slug: string | null }>(() =>
          sb.from("categories").select("id,name,slug").order("id"),
        ),
        readRows<{ post_id: number; conversation_id: string | null; sold_at: string | null }>(() =>
          sb.from("transactions").select("post_id,conversation_id,sold_at").order("id"),
        ),
        readRows<{ payload: { post_id?: number }; created_at: string }>(() =>
          sb
            .from("notifications")
            .select("payload,created_at")
            .eq("kind", "price_drop")
            .order("id"),
        ),
      ]);
    const matchesCity = (id: number | null) =>
      city === null || (suburbs.get(String(id))?.city ?? "Unassigned") === city;
    const posts = allPosts.filter((p) => matchesCity(p.suburb_id));
    const users = allUsers.filter((p) => matchesCity(p.verified_suburb_id));
    const communityRows = allCommunity.filter((p) => matchesCity(p.anchor_suburb_id));
    const communityReplies = communityRows.reduce((sum, p) => sum + p.replies[0].count, 0);
    const activeProfileRows = users.filter(
      (p) => p.is_deleted === false && p.is_banned === false && p.deleted_at === null,
    );
    const totalPosts = posts.length;
    const totalUsersAll = users.length;
    const activeUsers = activeProfileRows.length;
    const availablePosts = posts.filter((p) => p.status === "available");
    const soldPosts = posts.filter((p) => p.status === "sold");
    const bulkPosts = posts.filter((p) => p.batch_id !== null).length;
    const windowPosts = posts.filter((p) => Date.parse(p.created_at) >= weekStarts[0]);
    const windowProfiles = activeProfileRows.filter(
      (p) => Date.parse(p.created_at) >= weekStarts[0],
    );
    const postsLast7d = windowPosts.filter((p) => Date.parse(p.created_at) >= windowStartMs).length;

    // A message belongs to the sender's current verified city. Senderless system
    // messages and messages from removed profiles remain in Unassigned.
    async function messageCount(ids?: string[] | null, recent = false) {
      let q = sb.from("messages").select("*", { count: "exact", head: true });
      if (ids === null) q = q.is("sender_id", null);
      else if (ids) q = q.in("sender_id", ids);
      if (recent) q = q.gte("created_at", windowStartISO);
      const { count, error } = await q;
      if (error || count === null) throw new Error(error?.message ?? "Missing message count");
      return count;
    }
    // Keep PostgREST URLs below the gateway limit and bound concurrent requests.
    const groups: (string[] | null | undefined)[] = [];
    if (!city) groups.push(undefined);
    else {
      for (let i = 0; i < users.length; i += 100)
        groups.push(users.slice(i, i + 100).map((p) => p.id));
      if (city === "Unassigned") groups.push(null);
    }
    let messagesTotal = 0,
      messages7d = 0;
    for (let i = 0; i < groups.length; i += 4) {
      const counts = await Promise.all(
        groups
          .slice(i, i + 4)
          .map((ids) => Promise.all([messageCount(ids), messageCount(ids, true)])),
      );
      for (const [total, recent] of counts) {
        messagesTotal += total;
        messages7d += recent;
      }
    }

    const tally = (rows: unknown[] | null, key: string, fallback: string) => {
      const m = new Map<string, number>();
      for (const r of rows ?? []) {
        const v = (r as Record<string, unknown>)[key];
        const label = v == null || v === "" ? fallback : String(v);
        m.set(label, (m.get(label) ?? 0) + 1);
      }
      return m;
    };

    const byStatus: { status: string; count: number }[] = POST_STATUSES.map((status) => ({
      status,
      count: posts.filter((p) => p.status === status).length,
    }));
    // Fold any post whose status is null or outside POST_STATUSES into "(other)"
    // so the breakdown reconciles with the total.
    const otherStatus = (totalPosts ?? 0) - byStatus.reduce((a, r) => a + r.count, 0);
    if (otherStatus > 0) byStatus.push({ status: "(other)", count: otherStatus });
    byStatus.sort((a, b) => b.count - a.count);

    const byLanguage = [...tally(activeProfileRows, "language", "(not set)").entries()]
      .map(([code, count]) => ({ code, count }))
      .sort((a, b) => b.count - a.count);

    const suburbCounts = new Map<string, number>();
    for (const r of activeProfileRows ?? []) {
      const id = (r as { verified_suburb_id: string | number | null }).verified_suburb_id;
      const label = id == null ? "(not set)" : (suburbs.get(String(id))?.name ?? `Suburb #${id}`);
      suburbCounts.set(label, (suburbCounts.get(label) ?? 0) + 1);
    }
    const bySuburb = [...suburbCounts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Category id -> English label (needed before the series below can attribute
    // each windowed post to a category for the hover breakdown).
    const catName = new Map<string, string>();
    for (const c of categoryRows ?? []) {
      const row = c as { id: string | number; name: unknown; slug: string | null };
      catName.set(String(row.id), categoryLabel(row));
    }

    // Per-day (last 7 days) and per-week (last 8 weeks) counts of created_at rows,
    // each bucket carrying a `breakdown` (label -> count via `labelOf`) so the UI
    // can repaint the adjacent bar chart for the hovered bucket. Reused for both
    // posts (by category) and new signups (by language).
    type Slot = { count: number; breakdown: Map<string, number> };
    const newSlot = (): Slot => ({ count: 0, breakdown: new Map() });
    const finish = (date: string, s: Slot) => ({
      date,
      count: s.count,
      breakdown: Object.fromEntries(s.breakdown),
    });
    const add = (s: Slot, label: string) => {
      s.count += 1;
      s.breakdown.set(label, (s.breakdown.get(label) ?? 0) + 1);
    };

    const seriesDaily = (
      rows: unknown[] | null,
      labelOf: (r: Record<string, unknown>) => string,
    ) => {
      const perDay = new Map<string, Slot>(dayKeys.map((d) => [d, newSlot()]));
      for (const r of rows ?? []) {
        const rec = r as Record<string, unknown>;
        const day = String(rec.created_at ?? "").slice(0, 10);
        const slot = perDay.get(day);
        if (slot) add(slot, labelOf(rec));
      }
      return dayKeys.map((day) => finish(day.slice(5), perDay.get(day) as Slot));
    };
    const seriesWeekly = (
      rows: unknown[] | null,
      labelOf: (r: Record<string, unknown>) => string,
    ) => {
      const slots = Array.from({ length: WEEK_COUNT }, newSlot);
      for (const r of rows ?? []) {
        const rec = r as Record<string, unknown>;
        const iso = String(rec.created_at ?? "");
        if (iso.length < 10) continue;
        const dayMs = Date.UTC(
          Number(iso.slice(0, 4)),
          Number(iso.slice(5, 7)) - 1,
          Number(iso.slice(8, 10)),
        );
        const daysAgo = Math.floor((todayUTCms - dayMs) / DAY_MS);
        if (daysAgo < 0 || daysAgo >= WEEK_COUNT * 7) continue;
        add(slots[WEEK_COUNT - 1 - Math.floor(daysAgo / 7)], labelOf(rec));
      }
      return weekLabels.map((date, i) => finish(date, slots[i]));
    };

    const postCategoryLabel = (r: Record<string, unknown>): string => {
      const id = r.category_id as string | number | null;
      return id == null ? "Uncategorised" : (catName.get(String(id)) ?? "Uncategorised");
    };
    const userLanguageLabel = (r: Record<string, unknown>): string => {
      const lang = r.language;
      return lang == null || lang === "" ? "(not set)" : String(lang);
    };

    const postsDaily = seriesDaily(windowPosts, postCategoryLabel);
    const postsWeekly = seriesWeekly(windowPosts, postCategoryLabel);
    const usersDaily = seriesDaily(windowProfiles, userLanguageLabel);
    const usersWeekly = seriesWeekly(windowProfiles, userLanguageLabel);

    // Currently-available posts by category (English names).
    const availByCat = new Map<string, number>();
    for (const p of availablePosts ?? []) {
      const id = (p as { category_id: string | number | null }).category_id;
      const name = id == null ? "Uncategorised" : (catName.get(String(id)) ?? "Uncategorised");
      availByCat.set(name, (availByCat.get(name) ?? 0) + 1);
    }
    const byCategory = [...availByCat.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // Currently-available posts by suburb (reuses the suburb id -> name map).
    const availBySuburb = new Map<string, number>();
    for (const p of availablePosts ?? []) {
      const id = (p as { suburb_id: string | number | null }).suburb_id;
      const label = id == null ? "(not set)" : (suburbs.get(String(id))?.name ?? `Suburb #${id}`);
      availBySuburb.set(label, (availBySuburb.get(label) ?? 0) + 1);
    }
    const postsBySuburb = [...availBySuburb.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    // ---- sales ---------------------------------------------------------------
    // The seller declares this, so it is not inferred. When marking an item sold
    // they either pick a buyer from the people who messaged them, or choose
    // "Other (sold elsewhere)" — and that option writes a transaction with
    // `conversation_id` NULL. The migration that created the table says so
    // outright: "NULL for sales marked via the 'Other / sold offline' picker
    // option."
    //
    // Discriminate on `conversation_id`, NOT on `buyer_id`: buyer_id is also
    // nulled when a real buyer later deletes their account, so it would count a
    // genuine in-app sale as an outside one. On today's data the two happen to
    // agree, which is exactly the kind of coincidence that hides this bug.
    const conversationByPost = new Map<number, string | null>();
    const soldAtByPost = new Map<number, string | null>();
    for (const row of salesRows ?? []) {
      const r = row as {
        post_id?: number | null;
        conversation_id?: string | null;
        sold_at?: string | null;
      };
      if (r.post_id != null) {
        conversationByPost.set(r.post_id, r.conversation_id ?? null);
        soldAtByPost.set(r.post_id, r.sold_at ?? null);
      }
    }

    // When each listing was last discounted, from the notification stream.
    //
    // Keyed on the LATEST `created_at`, not on the last row of an id-ordered
    // scan: notification ids are not in time order (verified against production —
    // last-by-id disagrees with latest-by-time on these rows and moves the median
    // by more than a day). `order("id")` on the query is only there to make the
    // Range pagination in fetchAllRows deterministic.
    //
    // Spot-checked against production: for every sold-after-a-drop listing that
    // has any notification, the last notified `new_price_cents` equals the
    // listing's current `price_cents` — so where a timestamp exists it is the
    // real final drop, not an earlier one.
    const lastDropAtByPost = new Map<number, string>();
    for (const row of priceDropRows ?? []) {
      const r = row as { payload?: { post_id?: number | null } | null; created_at?: string | null };
      const postId = r.payload?.post_id;
      if (postId == null || !r.created_at) continue;
      const seen = lastDropAtByPost.get(postId);
      if (seen === undefined || r.created_at > seen) lastDropAtByPost.set(postId, r.created_at);
    }

    // Discount size, bucketed by percentage rather than by dollars: 20% off a
    // $50 chair and 20% off a $500 bike are the same decision by the seller,
    // while "$10 off" describes neither.
    const discountPcts: number[] = [];
    let givenAway = 0;
    // Two different clocks, and the labels on the dashboard say so. `daysAfterDrop`
    // starts at the last price cut; `daysFullPrice` starts at publication, because
    // a listing that was never discounted has no other starting line.
    const daysAfterDrop: number[] = [];
    const daysFullPrice: number[] = [];

    let soldOnPlatform = 0;
    let soldElsewhere = 0;
    let soldAfterPriceDrop = 0;
    let soldAtOriginalPrice = 0;
    for (const row of soldPosts ?? []) {
      const r = row as { id: number; price_cents: number | null; last_price_cents: number | null };
      const onPlatform = conversationByPost.get(r.id) != null;
      if (onPlatform) soldOnPlatform += 1;
      else soldElsewhere += 1;

      // The price split covers platform sales only. Whether dropping the price
      // here moved an item says nothing about one the seller sold on Gumtree and
      // came back to tick off.
      if (!onPlatform) continue;
      const dropped =
        r.last_price_cents != null && r.price_cents != null && r.last_price_cents > r.price_cents;

      const listedAt = (row as { created_at?: string | null }).created_at;
      const soldAt = soldAtByPost.get(r.id);
      const days =
        listedAt && soldAt ? (Date.parse(soldAt) - Date.parse(listedAt)) / 86_400_000 : null;

      if (dropped) {
        soldAfterPriceDrop += 1;
        if (r.price_cents === 0) givenAway += 1;
        else if (r.last_price_cents! > 0) {
          discountPcts.push(((r.last_price_cents! - r.price_cents!) / r.last_price_cents!) * 100);
        }
        const droppedAt = lastDropAtByPost.get(r.id);
        if (droppedAt && soldAt) {
          const since = (Date.parse(soldAt) - Date.parse(droppedAt)) / 86_400_000;
          if (Number.isFinite(since) && since >= 0) daysAfterDrop.push(since);
        }
      } else {
        soldAtOriginalPrice += 1;
        if (days != null && days >= 0) daysFullPrice.push(days);
      }
    }

    const median = (xs: number[]): number | null => {
      if (xs.length === 0) return null;
      const a = [...xs].sort((x, y) => x - y);
      const mid = a.length >> 1;
      return a.length % 2 ? a[mid]! : (a[mid - 1]! + a[mid]!) / 2;
    };

    // Buckets, not an average: the spread is the finding, and a mean is dragged
    // around by a couple of near-total drops on a sample this small.
    const discountBuckets = [
      { label: "Under 10% off", count: discountPcts.filter((p) => p < 10).length },
      { label: "10-24% off", count: discountPcts.filter((p) => p >= 10 && p < 25).length },
      { label: "25-49% off", count: discountPcts.filter((p) => p >= 25 && p < 50).length },
      { label: "50%+ off", count: discountPcts.filter((p) => p >= 50).length },
      // Dropping to zero is a different decision from discounting, so it is its
      // own row instead of an infinite-looking 100% inside "50%+".
      { label: "Given away", count: givenAway },
    ];

    // ---- community -----------------------------------------------------------
    const topicCounts = new Map<string, number>();
    let communityRestricted = 0;
    for (const row of communityRows ?? []) {
      const r = row as { topic?: string | null; restricted_at?: string | null };
      const slug = r.topic ?? "other";
      topicCounts.set(slug, (topicCounts.get(slug) ?? 0) + 1);
      if (r.restricted_at) communityRestricted += 1;
    }
    // Fixed order, and every topic present even at zero: a topic nobody has
    // posted in is a finding, and dropping the row would hide it.
    const communityByTopic = COMMUNITY_TOPICS.map((t) => ({
      topic: t.label,
      count: topicCounts.get(t.slug) ?? 0,
    }));

    const totalPostsCount = totalPosts ?? 0;
    const bulk = bulkPosts ?? 0;

    return NextResponse.json({
      activity: {
        messages7d: messages7d ?? 0,
        messagesTotal: messagesTotal ?? 0,
      },
      sales: {
        sold: soldOnPlatform + soldElsewhere,
        onPlatform: soldOnPlatform,
        elsewhere: soldElsewhere,
        afterPriceDrop: soldAfterPriceDrop,
        atOriginalPrice: soldAtOriginalPrice,
        medianDiscountPct: median(discountPcts),
        discountBuckets,
        medianDaysAfterDrop: median(daysAfterDrop),
        // How many of the discounted sales the figure above could actually be
        // computed for. Rendered next to it: without the denominator the median
        // reads as if it covered all of them.
        daysAfterDropCovered: daysAfterDrop.length,
        medianDaysFullPrice: median(daysFullPrice),
        daysFullPriceCovered: daysFullPrice.length,
      },
      community: {
        total: (communityRows ?? []).length,
        byTopic: communityByTopic,
        replies: communityReplies ?? 0,
        restricted: communityRestricted,
      },
      creation: {
        bulk,
        single: Math.max(0, totalPostsCount - bulk),
      },
      posts: {
        total: totalPosts ?? 0,
        available: availablePosts.length,
        last7d: postsLast7d ?? 0,
        byStatus,
        daily: postsDaily,
        weekly: postsWeekly,
        byCategory,
        bySuburb: postsBySuburb,
      },
      users: {
        active: activeUsers ?? 0,
        excluded: (totalUsersAll ?? 0) - (activeUsers ?? 0),
        bySuburb,
        byLanguage,
        daily: usersDaily,
        weekly: usersWeekly,
      },
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { error: `Unexpected error: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 },
    );
  }
}
