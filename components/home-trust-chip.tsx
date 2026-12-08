import { useId } from "react";
import { useSiteShell } from "./site-chrome-context";
import quokka from "./home-quokka.json";
import "./trust-chip.css";

// Port of app-v2 TrustArtwork and TrustChip at the app's base font scale.
const thresholds = [200, 300, 377, 462, 587, 700];
function mix(from: string, to: string, fraction: number) {
  const channel = (offset: number) => {
    const a = parseInt(from.slice(offset, offset + 2), 16);
    const b = parseInt(to.slice(offset, offset + 2), 16);
    return Math.round(a + (b - a) * fraction);
  };
  return `rgb(${[1, 3, 5].map(channel).join(",")})`;
}

export function HomeTrustChip({
  score: rawScore,
  newUserLabel,
}: {
  score: number;
  /** Set when the person has no record yet: the chip reads this instead of a score,
   * drawn with a 300 score's colours, as the app does. */
  newUserLabel?: string;
}) {
  const id = useId();
  const score = newUserLabel ? 300 : rawScore;
  const trustLabel = useSiteShell().t.home.trustLabel;
  const label = newUserLabel ?? trustLabel;
  const low = score < 300;
  const index = thresholds.findIndex((threshold) => score < threshold);
  const level = quokka.levels[String(index < 0 ? 7 : index + 1) as keyof typeof quokka.levels];
  const line = low ? "#8E949C" : "#F08A24";
  const ink = low ? "#53565D" : "#5A3518";
  const fills: Record<string, string> = {
    line,
    lineSoft: line,
    ink,
    inkSoft: ink,
    paw: "#FFF6EA",
    tongue: "#F6978E",
    spark: "#F5B800",
  };
  const color = low
    ? mix("#5C6672", "#9AA1AA", score / 299)
    : mix("#EF9132", "#E65C00", Math.min(1, (score - 300) / 500));
  function artwork(side: "back" | "front") {
    const gradient = `${id}-${side}`;
    return (
      <svg
        className={`q ${side}`}
        aria-hidden="true"
        width={quokka.viewBox[2] / quokka.unitsPerPoint}
        height={quokka.viewBox[3] / quokka.unitsPerPoint}
        viewBox={quokka.viewBox.join(" ")}
        style={{ top: -quokka.pillTopY / quokka.unitsPerPoint }}
      >
        <defs>
          <linearGradient
            id={gradient}
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2="0"
            y1={quokka.furGradient.y1}
            y2={quokka.furGradient.y2}
          >
            <stop offset="0" stopColor={low ? "#FBFBFC" : "#FFFAF3"} />
            <stop offset="1" stopColor={low ? "#ECEEF1" : "#FDEBD8"} />
          </linearGradient>
        </defs>
        {level[side].map(({ role, p }, i) => (
          <path
            key={i}
            d={quokka.paths[p as keyof typeof quokka.paths]}
            fill={role === "fur" ? `url(#${gradient})` : fills[role]}
            fillOpacity={role === "inkSoft" ? 0.35 : role === "lineSoft" ? 0.55 : 1}
            fillRule="evenodd"
          />
        ))}
      </svg>
    );
  }
  return (
    <span className="tc">
      {artwork("back")}
      <span
        className={newUserLabel ? "tp new-user" : "tp"}
        style={{ backgroundColor: low ? "#ECEEF1" : "#FDEBD8" }}
      >
        <span className={label.includes("\n") ? "tl two-line" : "tl"}>{label}</span>
        {!newUserLabel && (
          <b
            className="ts"
            style={{
              color: low
                ? `color-mix(in srgb, ${color} var(--trust-low-score-ink-strength, 100%), black)`
                : color,
            }}
          >
            {score}
          </b>
        )}
      </span>
      {artwork("front")}
    </span>
  );
}
