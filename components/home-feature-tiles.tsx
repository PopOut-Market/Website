import type { ReactNode } from "react";
import { homeFeatures } from "@/lib/home-feature-copy";
import { HomeTrustChip } from "./home-trust-chip";
import { SellerIcon } from "./seller-icon";
import { useSiteShell } from "./site-chrome-context";
import "./home-feature-tiles.css";

type Portrait = "mia" | "host";

function ProfileAvatar({ portrait }: { portrait: Portrait }) {
  const mia = portrait === "mia";
  const hair = mia ? "#594441" : "#49413e";
  return (
    <svg className="feature-avatar" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <circle cx="18" cy="18" r="18" fill={mia ? "#f4d9c8" : "#d9e7ec"} />
      {mia && (
        <path
          d="M9 16c0-7 4-11 9-11s9 4 9 11c0 4 .6 7 2 10-6 2-16 2-22 0 1.5-3 2-6 2-10Z"
          fill={hair}
        />
      )}
      <path d="M3 38c.8-8.5 6.5-12 15-12s14.2 3.5 15 12Z" fill={mia ? "#788d80" : "#798ba6"} />
      <path d="M15 22h6v4.3c0 2.8-6 2.8-6 0Z" fill="#b98468" />
      <path
        d="M10.8 15.2c0-5.4 3-8.4 7.2-8.4s7.2 3 7.2 8.4v2.5c0 4.8-3.5 8-7.2 8s-7.2-3.2-7.2-8Z"
        fill="#cb997b"
      />
      <path
        d={
          mia
            ? "M10 17C9.2 10.8 11.5 6 17.7 6c5.9 0 8.2 4.5 8 10.7-3.6-1.5-6.3-4.3-7.6-7.2-1.5 3.2-4.3 5.6-8.1 7.5Z"
            : "M10.4 16.8c-1.1-1.9-1.7-5 .1-7.7-.2-1.6 1.5-3.3 3.4-3.3 1.2-1.7 4.1-2.2 6-1.1 2.4-.4 4.6 1.2 4.8 3.2 2 .9 2.4 4.2.1 8.9l-1-5.4c-2.5 1.7-7.1 2.2-12 1Z"
        }
        fill={hair}
      />
      <g fill="#4e3933">
        <circle cx="14.9" cy="17.1" r=".85" />
        <circle cx="21.1" cy="17.1" r=".85" />
      </g>
      <path
        d="M16 20.5q2 1.9 4 0"
        fill="none"
        stroke="#835746"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Profile({
  name,
  verified,
  portrait,
}: {
  name: string;
  verified: string;
  portrait: Portrait;
}) {
  return (
    <div className="feature-profile feature-sample">
      <ProfileAvatar portrait={portrait} />
      <div>
        <strong>{name}</strong>
        <small>
          <SellerIcon name="shield" />
          {verified}
        </small>
      </div>
    </div>
  );
}

function FeatureRow({
  label,
  tiles,
  visuals,
}: {
  label: string;
  tiles: { title: string; body: string }[];
  visuals: ReactNode[];
}) {
  return (
    <div className="feature-row">
      <h3>{label}</h3>
      <ul>
        {tiles.map((tile, i) => (
          <li key={tile.title}>
            <div className="feature-visual">{visuals[i]}</div>
            <h4>{tile.title}</h4>
            <p>{tile.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HomeFeatureTiles() {
  const { locale, t } = useSiteShell();
  const c = homeFeatures[locale];
  return (
    <>
      <FeatureRow
        label={t.home.secondhand}
        tiles={c.secondhand}
        visuals={[
          <Profile key="profile" portrait="mia" name="Mia" verified={c.verified} />,
          <div key="meters" className="feature-meters">
            {[
              { score: 462, label: c.reliable },
              { score: 214, label: c.missed },
            ].map(({ score, label }) => (
              <div key={score}>
                <HomeTrustChip score={score} />
                <small>{label}</small>
              </div>
            ))}
          </div>,
          <div key="deposit" className="feature-deposit">
            <div className="feature-sample">
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <rect x="5" y="10" width="14" height="11" rx="3" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
              </svg>
              <div>
                <strong>{c.deposit}</strong>
                <small>{c.hold}</small>
              </div>
            </div>
            <span className="feature-receipt">
              <i aria-hidden="true">✓</i>
              {c.released}
            </span>
          </div>,
        ]}
      />
      <FeatureRow
        label={t.home.roomTitle}
        tiles={c.housing}
        visuals={[
          <div key="chat" className="feature-chat">
            <strong>{c.message}</strong>
            <span className="feature-receipt">
              <i aria-hidden="true">✓</i>
              {c.sent}
            </span>
          </div>,
          <div key="filters" className="feature-filters">
            {c.filters.map((f) => (
              <span key={f}>{f}</span>
            ))}
          </div>,
          <Profile key="host" portrait="host" name={c.host} verified={c.phoneVerified} />,
        ]}
      />
    </>
  );
}
