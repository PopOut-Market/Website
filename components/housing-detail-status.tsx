"use client";

import { BackNavLink } from "@/components/back-nav-link";
import { useSiteShell } from "@/components/site-chrome-context";

export function HousingDetailStatus({ retry }: { retry?: () => void }) {
  const { t, localizePath } = useSiteShell();
  return (
    <section className="mx-auto w-full max-w-[70rem] px-4 py-8 text-pop-ink sm:px-8">
      <BackNavLink href={`${localizePath("/")}#room-share`} className="min-h-11">
        {t.home.roomTitle}
      </BackNavLink>
      <h1 className="mt-10 text-2xl font-bold">
        {retry ? t.housing.loadError : t.housing.unavailable}
      </h1>
      {retry && (
        <button
          type="button"
          onClick={retry}
          className="mt-5 min-h-11 cursor-pointer rounded-pop-control border border-pop-hairline px-5 font-semibold hover:border-pop-brand"
        >
          {t.marketSupabaseRetry}
        </button>
      )}
    </section>
  );
}
