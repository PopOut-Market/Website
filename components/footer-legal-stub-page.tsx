"use client";

import { useSiteShell } from "@/components/site-chrome-context";
import { BackNavLink } from "@/components/back-nav-link";

export function FooterLegalStubPage({ title }: { title: string }) {
  const { t, localizePath } = useSiteShell();
  return (
    <section className="flex flex-1 flex-col py-8">
      <div className="site-container site-prose">
        <BackNavLink href={localizePath("/")}>{t.footerBackHome}</BackNavLink>
        <h1 className="site-h3 mt-6 text-gray-900">{title}</h1>
        <p className="site-body mt-3  text-gray-600">{t.footerLegalStub}</p>
      </div>
    </section>
  );
}
