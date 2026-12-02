"use client";
import Image from "next/image";
import { useSiteShell } from "./site-chrome-context";
import { STORES, badgeStyle, canInstallHere } from "./store-qr-dialog";

// Phones and tablets open their store directly. On a computer the badge opens that
// store's code for the visitor to scan with their phone.
export function StoreLinks() {
  const { t, openStoreCodes } = useSiteShell();
  return (
    <div className="stores">
      {STORES.map((store) => (
        <a
          key={store.id}
          href={store.href}
          onClick={(event) => {
            if (canInstallHere()) return;
            event.preventDefault();
            openStoreCodes(store.id);
          }}
        >
          <Image
            src={store.badge}
            alt={store.id === "ios" ? t.appStoreAlt : t.googlePlayAlt}
            width={store.width}
            height={40}
            style={badgeStyle(store.width)}
            unoptimized
          />
        </a>
      ))}
    </div>
  );
}
