import { useSiteShell } from "./site-chrome-context";
import { browseFeedCopy } from "@/lib/browse-feed-copy";

export function MarketCityHeading({
  kind,
  categoryHeading,
  area,
  open,
  onOpen,
}: {
  categoryHeading?: string;
  kind: "market" | "rooms" | "entire";
  area: string;
  open: boolean;
  onOpen: () => void;
}) {
  const { locale, t } = useSiteShell();
  const [before, after] = (categoryHeading ?? browseFeedCopy[locale][kind]).split("{area}");
  const areaPicker = (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={`${t.marketAreaPickerAria}: ${area}`}
      title={area}
      className="inline-flex min-w-0 items-center gap-1 rounded-lg text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
    >
      <span className="truncate">{area}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[.9em] shrink-0"
      >
        <path d="m4 7 6 6 6-6" />
      </svg>
    </button>
  );
  if (after === undefined) {
    return (
      <div className="browse-heading gap-x-3">
        <h1>{before}</h1>
        {areaPicker}
      </div>
    );
  }
  return (
    <h1 className="browse-heading">
      {before && <span>{before}</span>}
      {areaPicker}
      {after && <span>{after}</span>}
    </h1>
  );
}
