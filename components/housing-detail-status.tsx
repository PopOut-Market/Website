"use client";

import { BackNavLink } from "@/components/back-nav-link";
import { useSiteShell } from "@/components/site-chrome-context";

export function HousingDetailStatus({ retry }: { retry?: () => void }) {
  const { t, localizePath } = useSiteShell();
  return (
    <section className="site-container py-8 text-pop-ink">
      <BackNavLink href={`${localizePath("/")}#room-share`} className="min-h-11">
        {t.home.roomTitle}
      </BackNavLink>
      <h1 className="site-h3 mt-8">
        {retry ? t.housing.loadError : t.housing.unavailable}
      </h1>
      {retry && (
        <button
          type="button"
          onClick={retry}
          className="mt-6 min-h-11 cursor-pointer rounded-pop-control border border-pop-hairline px-6 font-semibold hover:border-pop-brand"
        >
          {t.marketSupabaseRetry}
        </button>
      )}
    </section>
  );
}
