import { SellerIcon } from "@/components/seller-icon";
import { depositCopy } from "@/lib/deposit-copy";
import { localeFromParams, type LocaleParams } from "@/lib/server-locale";
import { CONTACT_PHONE, CONTACT_TEL, FOOTER_CONTACT_EMAIL } from "@/lib/site-config";
import { localizedAlternates, OG_IMAGE } from "@/lib/seo";
import { toLocalePath } from "@/lib/site-locale-routing";
import "@/components/seller-page.css";

const icons = ["card", "shield", "undo", "coin", "chat"] as const;

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await localeFromParams(params);
  const copy = depositCopy[locale];
  const path = "/help/no-show-bond";
  const description = copy.intro;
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
    alternates: { canonical, languages: localizedAlternates(path) },
  };
}

function bulletText(text: string) {
  return text.split(/(\{email\}|\{phone\})/).map((part) => {
    if (part === "{email}")
      return (
        <a key={part} href={`mailto:${FOOTER_CONTACT_EMAIL}`}>
          {FOOTER_CONTACT_EMAIL}
        </a>
      );
    if (part === "{phone}")
      return (
        <a key={part} href={CONTACT_TEL}>
          {CONTACT_PHONE}
        </a>
      );
    return part;
  });
}

export default async function NoShowBondPage({ params }: LocaleParams) {
  const copy = depositCopy[await localeFromParams(params)];
  return (
    <article className="seller-canvas">
      <div className="deposit-page">
        <header>
          <h1>{copy.title}</h1>
          <p>{copy.intro}</p>
        </header>
        {copy.sections.map(({ heading, bullets }, index) => (
          <section className="seller-block" key={heading}>
            <h2 className="seller-heading">
              <SellerIcon name={icons[index]} size={20} />
              {heading}
            </h2>
            <ul>
              {bullets.map((text) => (
                <li key={text}>{bulletText(text)}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";
export const dynamic = "force-static";
