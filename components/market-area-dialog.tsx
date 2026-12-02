"use client";

import { showModalQuietly } from "@/lib/show-modal";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SiteCopy } from "@/lib/site-i18n";
import type { ActiveSuburb } from "@/lib/supabase/fetch-active-suburbs";

/**
 * The area picker on /market: a centred sheet over everything (a native modal
 * dialog sits in the top layer, so the sticky header can never cover it), found by
 * typing rather than scrolling. A city has 300 to 900 suburbs, so the sheet opens
 * on the search box with the current area and the city's centre under it, and
 * "View all" lists every suburb by initial letter for anyone who wants to browse.
 */

type Copy = Pick<
  SiteCopy,
  | "marketAreaModalTitle"
  | "marketAreaCloseAria"
  | "marketAreaCount"
  | "marketAreaSearchPlaceholder"
  | "marketAreaViewAll"
  | "marketAreaCollapse"
  | "marketAreaNoResults"
  | "marketAreaCurrent"
>;

/** Lower case without accents, so "chateau" finds "Château". */
function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Names starting with the query first, then a word in them, then anywhere. */
function search(suburbs: ActiveSuburb[], query: string, label: (s: ActiveSuburb) => string) {
  const q = fold(query);
  const ranked: { suburb: ActiveSuburb; rank: number }[] = [];
  for (const suburb of suburbs) {
    const name = fold(label(suburb));
    const rank = name.startsWith(q)
      ? 0
      : name.split(/[\s-]+/).some((word) => word.startsWith(q))
        ? 1
        : name.includes(q)
          ? 2
          : -1;
    if (rank >= 0) ranked.push({ suburb, rank });
  }
  return ranked.sort((a, b) => a.rank - b.rank).map((r) => r.suburb);
}

function SuburbRow({
  suburb,
  label,
  selected,
  note,
  onChoose,
}: {
  suburb: ActiveSuburb;
  label: string;
  selected: boolean;
  note?: string;
  onChoose: (suburb: ActiveSuburb) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onChoose(suburb)}
        aria-current={selected ? "true" : undefined}
        className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-base font-semibold transition-colors ${
          selected ? "bg-brand-tint text-black" : "text-black hover:bg-black/5"
        }`}
      >
        <span className="min-w-0 truncate">{label}</span>
        <span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-brand-700">
          {note}
          {selected && (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m4.5 10.5 3.5 3.5 7.5-8" />
            </svg>
          )}
        </span>
      </button>
    </li>
  );
}

export function MarketAreaDialog({
  open,
  onClose,
  cityName,
  suburbs,
  selected,
  defaultSuburbId,
  label,
  onChoose,
  copy,
}: {
  open: boolean;
  onClose: () => void;
  cityName: string;
  suburbs: ActiveSuburb[];
  selected: ActiveSuburb;
  /** The city's centre, offered under the current area. */
  defaultSuburbId: number;
  /** A suburb's display name. */
  label: (suburb: ActiveSuburb) => string;
  onChoose: (suburb: ActiveSuburb) => void;
  copy: Copy;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) {
      setQuery("");
      setShowAll(false);
      showModalQuietly(node);
      // Straight into the search box with a keyboard and mouse; on a phone the
      // keyboard would cover half the sheet before the reader asked for it.
      if (window.matchMedia("(pointer: fine)").matches) input.current?.focus();
    }
    if (!open && node.open) node.close();
  }, [open]);

  const results = useMemo(
    () => (query.trim() ? search(suburbs, query, label) : []),
    [suburbs, query, label],
  );
  const groups = useMemo(() => {
    const byLetter = new Map<string, ActiveSuburb[]>();
    for (const suburb of suburbs) {
      const letter = fold(label(suburb)).charAt(0).toUpperCase() || "#";
      byLetter.set(letter, [...(byLetter.get(letter) ?? []), suburb]);
    }
    return [...byLetter.entries()];
  }, [suburbs, label]);

  const centre = suburbs.find((s) => s.id === defaultSuburbId);
  const searching = query.trim().length > 0;
  const tall = searching || showAll;
  // Safari (26) sizes an auto-height box whose content is a percentage of it, or a
  // flex child starting from 0%, as 0 tall: the sheet collapsed to nothing and only
  // the backdrop showed. So nothing here depends on the dialog's own height. At
  // rest the sheet is as tall as its content, capped in viewport units; searching
  // or browsing everything it gets a fixed height, and only then does the list
  // fill the room left.
  const sheetHeight = tall ? "h-[min(640px,calc(100dvh-32px))]" : "max-h-[calc(100dvh-32px)]";

  return (
    <dialog
      tabIndex={-1}
      ref={dialog}
      aria-labelledby="market-area-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto w-[min(480px,calc(100vw-32px))] max-w-none overflow-hidden rounded-3xl bg-white p-0 text-black shadow-card backdrop:bg-black/40 ${sheetHeight}`}
    >
      <div className={`flex flex-col ${sheetHeight}`}>
        <div className="shrink-0 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="market-area-title" className="text-xl font-semibold">
                {copy.marketAreaModalTitle}
              </h2>
              <p className="mt-1 text-sm text-black/55">
                {copy.marketAreaCount
                  .replace("{city}", cityName)
                  .replace("{count}", suburbs.length.toLocaleString("en-AU"))}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.marketAreaCloseAria}
              className="-mr-1 -mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-black/55 transition-colors hover:bg-black/5 hover:text-black"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <label className="mt-4 flex h-12 items-center gap-2 rounded-2xl border border-black/10 bg-surface-base px-4 focus-within:border-brand-500">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 text-black/45"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={input}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.marketAreaSearchPlaceholder}
              aria-label={copy.marketAreaSearchPlaceholder}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              onKeyDown={(event) => {
                if (event.key === "Enter" && results[0]) onChoose(results[0]);
              }}
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-black/40"
            />
          </label>
        </div>

        {/* No vertical padding on the scroller itself: the letter headings stick to
            its top edge, and a padding strip above them let rows show through. */}
        <div
          className={`min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-4 ${tall ? "flex-1" : ""}`}
        >
          <div className="py-3">
            {searching ? (
              results.length > 0 ? (
                <ul>
                  {results.map((suburb) => (
                    <SuburbRow
                      key={suburb.id}
                      suburb={suburb}
                      label={label(suburb)}
                      selected={suburb.id === selected.id}
                      onChoose={onChoose}
                    />
                  ))}
                </ul>
              ) : (
                <p className="px-3 py-8 text-center text-sm text-black/55">
                  {copy.marketAreaNoResults.replace("{query}", query.trim())}
                </p>
              )
            ) : (
              <>
                <ul>
                  <SuburbRow
                    suburb={selected}
                    label={label(selected)}
                    selected
                    note={copy.marketAreaCurrent}
                    onChoose={onChoose}
                  />
                  {centre && centre.id !== selected.id && (
                    <SuburbRow
                      suburb={centre}
                      label={label(centre)}
                      selected={false}
                      onChoose={onChoose}
                    />
                  )}
                </ul>
                {showAll &&
                  groups.map(([letter, list]) => (
                    <section key={letter}>
                      <h3 className="sticky top-0 z-[1] bg-white px-3 pb-1 pt-3 text-xs font-semibold text-black/45">
                        {letter}
                      </h3>
                      <ul>
                        {list.map((suburb) => (
                          <SuburbRow
                            key={suburb.id}
                            suburb={suburb}
                            label={label(suburb)}
                            selected={suburb.id === selected.id}
                            onChoose={onChoose}
                          />
                        ))}
                      </ul>
                    </section>
                  ))}
              </>
            )}
          </div>
        </div>

        {!searching && suburbs.length > 0 && (
          <div className="shrink-0 border-t border-black/5 px-5 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              aria-expanded={showAll}
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-black/10 text-sm font-semibold text-black transition-colors hover:border-brand-500"
            >
              {showAll
                ? copy.marketAreaCollapse
                : `${copy.marketAreaViewAll} (${suburbs.length.toLocaleString("en-AU")})`}
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`}
              >
                <path d="M5 8l5 5 5-5z" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
