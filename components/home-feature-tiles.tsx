import Image from "next/image";
import type { ReactNode } from "react";
import { homeFeatures } from "@/lib/home-feature-copy";
import { HomeTrustChip } from "./home-trust-chip";
import { SellerIcon } from "./seller-icon";
import { useSiteShell } from "./site-chrome-context";
import "./home-feature-tiles.css";

function Profile({
  name,
  verified,
  avatar,
}: {
  name: string;
  verified: string;
  avatar: "koala" | "kangaroo";
}) {
  return (
    <div className="feature-profile feature-sample">
      <Image
        className="feature-avatar"
        src={`/images/avatars/${avatar}-circle.webp`}
        width={36}
        height={36}
        alt=""
        unoptimized
      />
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
          <Profile key="profile" avatar="koala" name="Mia" verified={c.verified} />,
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
        label={t.home.rentalsLabel}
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
          <Profile key="host" avatar="kangaroo" name={c.host} verified={c.phoneVerified} />,
        ]}
      />
    </>
  );
}
