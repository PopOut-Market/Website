import { BackNavLink } from "@/components/back-nav-link";
import { UpdatedOn } from "@/components/updated-on";
import { dateModifiedFor } from "@/lib/content-dates";
import { rules } from "@/lib/rules";
import { localizedAlternates, OG_IMAGE } from "@/lib/seo";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { COPY } from "@/lib/site-i18n";
import { toLocalePath } from "@/lib/site-locale-routing";
import type { Metadata } from "next";

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";
export const dynamic = "force-static";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await localeFromParams(params);
  const copy = rules[locale];
  const path = "/rules";
  const description = [copy.trading.title, copy.community.title].join(" · ");
  const canonical = toLocalePath(path, locale);
  return {
    title: copy.title,
    description,
    openGraph: {
      title: copy.title,
      description,
      url: canonical,
      type: "website" as const,
      images: [OG_IMAGE],
    },
    alternates: {
      canonical,
      languages: localizedAlternates(path),
    },
  };
}

export default async function RulesPage({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  const copy = rules[locale];
  return (
    <section className="flex flex-1 flex-col py-6 sm:py-8">
      <div className="site-container site-prose space-y-6">
        <BackNavLink href={toLocalePath("/", locale)}>{COPY[locale].footerBackHome}</BackNavLink>
        <article className="site-panel space-y-6">
          <header>
            <h1 className="site-h2">{copy.title}</h1>
            <UpdatedOn iso={dateModifiedFor("/rules")} locale={locale} />
          </header>
          {[copy.trading, copy.community].map((group) => (
            <section key={group.title} className="site-body space-y-6">
              <h2 className="site-h3">{group.title}</h2>
              {group.intro?.split("\n\n").map((text) => (
                <p key={text}>{text}</p>
              ))}
              {Object.entries(group.sections).map(([key, section]) => (
                <section key={key} className="space-y-3">
                  <h3 className="site-title">{section.title}</h3>
                  {section.kind === "list" ? (
                    <>
                      <p>{section.intro}</p>
                      <ul className="list-disc space-y-3 pl-5">
                        {section.blocks.map(({ title, body }) => (
                          <li key={title}>
                            <strong className="block">{title}</strong>
                            {body}
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    section.paragraphs.map((text) => <p key={text}>{text}</p>)
                  )}
                </section>
              ))}
            </section>
          ))}
          <p className="site-caption">{copy.closingNote}</p>
        </article>
      </div>
    </section>
  );
}
