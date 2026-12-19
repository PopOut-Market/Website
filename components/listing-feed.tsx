"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { SiteCopy } from "@/lib/site-i18n";

export type FeedPage<Item, Cursor> = {
  items: Item[];
  next: Cursor | null;
  notice?: string;
};

function appendUnique<Item extends { id: string }>(previous: Item[], incoming: Item[]) {
  const seen = new Set(previous.map((item) => item.id));
  const merged = [...previous];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function ListingFeed<Item extends { id: string }, Cursor>({
  initial,
  fetchPage,
  refreshOnMount,
  configured,
  className,
  gridClass,
  listLabel,
  emptyState,
  skeletons,
  renderCard,
  t,
}: {
  initial?: FeedPage<Item, Cursor>;
  fetchPage: (cursor: Cursor | null) => Promise<FeedPage<Item, Cursor>>;
  refreshOnMount: boolean;
  configured: boolean;
  className?: string;
  gridClass: string;
  listLabel?: string;
  emptyState?: ReactNode;
  skeletons: ReactNode;
  renderCard: (item: Item) => ReactNode;
  t: SiteCopy;
}) {
  const [page, setPage] = useState<FeedPage<Item, Cursor>>(() => ({
    ...initial,
    items: appendUnique([], initial?.items ?? []),
    next: initial?.next ?? null,
  }));
  const [phase, setPhase] = useState<"ready" | "loading" | "error">(
    initial ? "ready" : configured ? "loading" : "error",
  );
  const generation = useRef(0);
  const inFlight = useRef(false);
  const focusFrom = useRef<number | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const action = useRef<HTMLButtonElement>(null);

  const load = useCallback(
    async (previous?: FeedPage<Item, Cursor>, returnFocus = false) => {
      if (inFlight.current || !configured) return;
      inFlight.current = true;
      const run = ++generation.current;
      if (!previous) setPage({ items: [], next: null });
      setPhase("loading");
      try {
        const incoming = await fetchPage(previous?.next ?? null);
        if (generation.current !== run) return;
        setPage({
          items: appendUnique(previous?.items ?? [], incoming.items),
          next: incoming.next,
          notice: previous ? previous.notice : incoming.notice,
        });
        setPhase("ready");
      } catch {
        if (generation.current === run) setPhase("error");
      } finally {
        if (generation.current === run) {
          inFlight.current = false;
          if (returnFocus) focusFrom.current = previous?.items.length ?? 0;
        }
      }
    },
    [configured, fetchPage],
  );

  useEffect(() => {
    if (refreshOnMount) void load();
    return () => {
      generation.current++;
      inFlight.current = false;
      focusFrom.current = null;
    };
  }, [load, refreshOnMount]);

  useLayoutEffect(() => {
    const index = focusFrom.current;
    if (phase === "loading" || index === null) return;
    focusFrom.current = null;
    // A reader who moved elsewhere during the request keeps that focus.
    if (document.activeElement !== document.body) return;
    const card = grid.current?.children[Math.min(index, page.items.length - 1)]?.querySelector("a");
    (action.current ?? card)?.focus({ preventScroll: true });
  }, [phase, page]);

  const busy = phase === "loading";
  const failed = phase === "error";
  const empty = !busy && !failed && !page.items.length && page.next === null;
  const retryEmpty = empty && !emptyState;
  return (
    <div className={className} aria-busy={busy}>
      {page.notice && (
        <p className="mb-3 rounded-2xl bg-surface-raised px-4 py-2.5 text-center text-xs text-black/60 sm:text-sm">
          {page.notice}
        </p>
      )}
      {(page.items.length > 0 || busy) && (
        <ul
          ref={grid}
          className={gridClass}
          aria-label={busy && !page.items.length ? t.marketSupabaseLoadingAria : listLabel}
        >
          {page.items.map((item) => (
            <li key={item.id} className="min-w-0">
              {renderCard(item)}
            </li>
          ))}
          {busy && skeletons}
        </ul>
      )}
      {empty && emptyState}
      {!busy && (failed || retryEmpty || (configured && page.next !== null)) && (
        <div className="mt-8 flex flex-col items-center gap-3 text-center [overflow-anchor:none] mobile:mt-6">
          {(failed || retryEmpty) && (
            <p role="status" className="text-sm text-black/55">
              {failed ? t.marketSupabaseLoadError : t.marketSupabaseEmpty}
            </p>
          )}
          <button
            ref={action}
            type="button"
            onClick={() => void load(page.next !== null ? page : undefined, true)}
            className="inline-flex h-(--site-hit) min-h-11 items-center justify-center gap-1 rounded-(--site-radius-button) bg-white px-3 text-sm font-semibold text-pop-ink transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
          >
            {failed || retryEmpty ? t.marketSupabaseRetry : t.marketShowMore}
            {!failed && !retryEmpty && (
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                aria-hidden="true"
                className="size-4"
              >
                <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
