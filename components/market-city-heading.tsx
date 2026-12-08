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
  return (
    <h1 className="browse-heading">
      {before}
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${t.marketAreaPickerAria}: ${area}`}
        title={area}
        className="inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-lg text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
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
      {after}
    </h1>
  );
}
