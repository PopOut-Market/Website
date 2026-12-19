"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HomeTrustChip } from "@/components/home-trust-chip";
import { useSiteShell } from "@/components/site-chrome-context";
import type { ListingSeller } from "@/lib/market-post-detail";

const animals = new Set(["cockatoo", "kangaroo", "koala", "quokka", "wombat"]);

export function SellerAvatar({
  photoUrl,
  defaultAvatar,
}: Pick<ListingSeller, "photoUrl" | "defaultAvatar">) {
  const [failed, setFailed] = useState<string | null>(null);
  const animal =
    defaultAvatar && animals.has(defaultAvatar) ? `/images/avatars/${defaultAvatar}.webp` : null;
  const src = photoUrl && photoUrl !== failed ? photoUrl : animal;
  return (
    <span className="listing-avatar">
      {src ? (
        <Image src={src} alt="" width={56} height={56} onError={() => setFailed(src)} />
      ) : (
        <span aria-hidden="true">?</span>
      )}
    </span>
  );
}

export function SellerTrust({
  score,
  hasRecord,
  newUser,
}: {
  score: number | null;
  hasRecord: boolean | null;
  newUser: string;
}) {
  if (hasRecord === false) return <HomeTrustChip score={300} newUserLabel={newUser} />;
  return score !== null ? <HomeTrustChip score={score} /> : null;
}

export function ListingSellerCard({ seller, newUser }: { seller: ListingSeller; newUser: string }) {
  const { localizePath } = useSiteShell();
  const content = (
    <>
      <SellerAvatar photoUrl={seller.photoUrl} defaultAvatar={seller.defaultAvatar} />
      <span className="listing-seller-text">
        <b>{seller.nickname}</b>
        {seller.suburb && <span>{seller.suburb}</span>}
      </span>
      <SellerTrust score={seller.trustScore} hasRecord={seller.hasRecord} newUser={newUser} />
    </>
  );
  return seller.publicId ? (
    <Link
      className="listing-card listing-seller"
      href={localizePath("/u/" + encodeURIComponent(seller.publicId))}
    >
      {content}
    </Link>
  ) : (
    <section className="listing-card listing-seller">{content}</section>
  );
}
