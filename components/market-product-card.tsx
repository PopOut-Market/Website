"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSiteShell } from "./site-chrome-context";
import { housingCardCopy } from "@/lib/housing-card-copy";
import { listingDetailCopy } from "@/lib/listing-detail-copy";
import { formatAppPrice, listingHeading, type MarketCardProduct } from "@/lib/market-product";
import "./market-product-card.css";

const HOUR = 3_600_000;

function FreshnessBadge({ createdAt }: { createdAt: string | null }) {
  const { t } = useSiteShell();
  const [label, setLabel] = useState<"marketBadgeNew" | "marketBadgeToday" | null>(null);
  useEffect(() => {
    const created = Date.parse(createdAt ?? "");
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      const age = Date.now() - created;
      const cutoff = age < 6 * HOUR ? 6 * HOUR : 24 * HOUR;
      if (!Number.isFinite(age) || age >= cutoff) {
        setLabel(null);
        return;
      }
      setLabel(cutoff === 6 * HOUR ? "marketBadgeNew" : "marketBadgeToday");
      timer = setTimeout(update, Math.min(cutoff - age, 24 * HOUR));
    }
    update();
    return () => clearTimeout(timer);
  }, [createdAt]);
  return label && <span className="market-card-badge">{t[label]}</span>;
}

export function MarketProductCard({
  product,
  regionLabel,
  href,
  nofollow,
  titleAs: Title = "h3",
  sizes = "(max-width: 640px) 48vw, 240px",
}: {
  product: MarketCardProduct;
  regionLabel?: string | null;
  href: string;
  nofollow?: boolean;
  titleAs?: "h2" | "h3" | "p";
  sizes?: string;
}) {
  const { locale, t } = useSiteShell();
  const copy = listingDetailCopy[locale];
  const [failed, setFailed] = useState<string | null>(null);
  const photo = product.imageUrl && product.imageUrl !== failed ? product.imageUrl : null;
  return (
    <Link href={href} rel={nofollow ? "nofollow" : undefined} className="market-product-card">
      <div className="market-card-photo" data-empty={!photo || undefined}>
        {photo ? (
          <Image src={photo} alt="" fill sizes={sizes} onError={() => setFailed(photo)} />
        ) : (
          <>
            <Image
              src="/images/illustrations/saved-secondhand-grey-v1.webp"
              width={128}
              height={128}
              alt=""
            />
            <span className="market-card-no-photos">{housingCardCopy[locale].noPhotos}</span>
          </>
        )}
        {product.status === "reserved" ? (
          <span className="market-card-badge">{copy.reserved}</span>
        ) : (
          product.status !== "sold" && (
            <FreshnessBadge key={product.createdAt} createdAt={product.createdAt} />
          )
        )}
      </div>
      <div className="market-card-body">
        <Title className="market-card-title">{listingHeading(product.title)}</Title>
        <div className="market-card-row">
          <strong>{formatAppPrice(product.priceCents, t.homePriceFree)}</strong>
          {regionLabel && <span>{regionLabel}</span>}
        </div>
      </div>
      {product.status === "sold" && <span className="market-card-sold">{copy.sold}</span>}
    </Link>
  );
}
