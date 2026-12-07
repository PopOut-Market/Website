import { MarketProductCard } from "./market-product-card";
import Link from "next/link";
import type { ReactNode } from "react";
import { HousingCard } from "./housing-card";
import { ListingIcon } from "./listing-icons";
import { ListingAppButton } from "./listing-qr-dialog";
import { SellerAvatar, SellerTrust } from "./seller-identity";
import { SellerIcon } from "./seller-icon";
import { housingCardCopy } from "@/lib/housing-card-copy";
import { listingDetailCopy } from "@/lib/listing-detail-copy";
import { sellerCopy } from "@/lib/seller-copy";
import { CONTACT_PHONE, CONTACT_TEL, FOOTER_CONTACT_EMAIL } from "@/lib/site-config";
import type { Locale } from "@/lib/site-i18n";
import { toLocalePath } from "@/lib/site-locale-routing";
import { getPostImageUrl } from "@/lib/supabase/post-image-url";
import type { PublicSeller, SellerItem } from "@/lib/supabase/public-seller";
import "./seller-page.css";

const timeZone = "Australia/Melbourne";
const melbourneDay = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function verification(seller: PublicSeller, locale: Locale) {
  const copy = sellerCopy[locale];
  if (!seller.verified_suburb_name) return null;
  if (seller.verified_freshness === "over_a_month") return copy.expired;
  if (!seller.last_location_verified_at) return null;
  const verified = new Date(seller.last_location_verified_at);
  const days =
    (Date.parse(melbourneDay.format(new Date())) - Date.parse(melbourneDay.format(verified))) /
    86_400_000;
  if (days <= 0) return copy.today;
  return (days === 1 ? copy.oneDay : copy.days).replace("{count}", String(days));
}

function MetaRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <p className="seller-row">
      {icon}
      <span>{children}</span>
    </p>
  );
}

function MarketTile({ item, sold, locale }: { item: SellerItem; sold: boolean; locale: Locale }) {
  return (
    <MarketProductCard
      product={{
        title: item.title,
        priceCents: item.price_cents,
        createdAt: item.created_at,
        imageUrl: getPostImageUrl(item.thumbnail_path),
        status: sold ? "sold" : "available",
      }}
      regionLabel={item.suburb_name ?? ""}
      href={toLocalePath("/market/p/" + item.id, locale)}
      titleAs="h3"
    />
  );
}

export function SellerPage({ seller, locale }: { seller: PublicSeller; locale: Locale }) {
  const t = sellerCopy[locale];
  const name = (template: string) => template.replace("{name}", () => seller.nickname);
  const verified = verification(seller, locale);
  const joined =
    seller.joined_at &&
    new Intl.DateTimeFormat(locale === "en" ? "en-AU" : locale, {
      timeZone,
      dateStyle: "long",
    }).format(new Date(seller.joined_at));
  const action = (
    <ListingAppButton token={null} className="seller-message" chat>
      {name(t.message)}
    </ListingAppButton>
  );
  const hasMarket = seller.available.length > 0 || seller.sold.length > 0;
  return (
    <div className="seller-canvas seller-profile">
      <div className="seller-layout">
        <div className="seller-sidebar">
          <section className="seller-block seller-profile-block">
            <div className="seller-person">
              <SellerAvatar photoUrl={seller.photoUrl} defaultAvatar={seller.default_avatar} />
              <div>
                <h1>{seller.nickname}</h1>
                {seller.user_number != null && <p>#{seller.user_number}</p>}
              </div>
              <SellerTrust
                score={seller.trust_score}
                hasRecord={seller.has_record}
                newUser={listingDetailCopy[locale].newUser}
              />
            </div>
            {seller.recently_online && (
              <MetaRow icon={<SellerIcon name="online" />}>{t.online}</MetaRow>
            )}
            {joined && (
              <MetaRow icon={<ListingIcon name="CalendarBlank" size={16} />}>
                {t.joined.replace("{date}", joined)}
              </MetaRow>
            )}
            {seller.verified_suburb_name && (
              <MetaRow icon={<ListingIcon name="MapPin" size={16} />}>
                {t.suburb.replace("{suburb}", () => seller.verified_suburb_name!)}
              </MetaRow>
            )}
            {verified && <MetaRow icon={<SellerIcon name="shield" />}>{verified}</MetaRow>}
            <div className="seller-desktop-action">{action}</div>
          </section>
          <section className="seller-block seller-buying">
            <h2 className="seller-heading">
              <SellerIcon name="shield" size={20} />
              {name(t.buying)}
            </h2>
            <MetaRow icon={<SellerIcon name="coin" />}>{name(t.pay)}</MetaRow>
            <MetaRow icon={<SellerIcon name="shield" />}>{name(t.deposit)}</MetaRow>
            <Link className="seller-help-link" href={toLocalePath("/help/no-show-bond", locale)}>
              {t.how}
              <span aria-hidden="true">›</span>
            </Link>
            <div className="seller-contact">
              <p>{t.questions}</p>
              <a href={`mailto:${FOOTER_CONTACT_EMAIL}`}>
                <SellerIcon name="mail" />
                {FOOTER_CONTACT_EMAIL}
              </a>
              <a href={CONTACT_TEL}>
                <SellerIcon name="phone" />
                {CONTACT_PHONE}
              </a>
            </div>
          </section>
        </div>
        <div className="seller-listings">
          {hasMarket && (
            <div className="seller-block seller-market">
              {seller.available.length > 0 && (
                <section>
                  <h2 className="sr-only">{t.available}</h2>
                  <div className="seller-tiles">
                    {seller.available.map((item) => (
                      <MarketTile key={item.id} item={item} locale={locale} sold={false} />
                    ))}
                  </div>
                  {seller.available_count > seller.available.length && (
                    <ListingAppButton token={null} className="seller-see-all">
                      {t.seeAll.replace("{count}", String(seller.available_count))}
                    </ListingAppButton>
                  )}
                </section>
              )}
              {seller.sold.length > 0 && (
                <section>
                  <h2 className="sr-only">{t.soldGroup}</h2>
                  <div className="seller-tiles seller-sold">
                    {seller.sold.map((item) => (
                      <MarketTile key={item.id} item={item} locale={locale} sold />
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
          {seller.housing.length > 0 && (
            <section className="seller-block seller-housing">
              <h2 className="sr-only">{t.housing}</h2>
              {seller.housing.map((item) => (
                <HousingCard
                  key={item.id}
                  item={item}
                  href={toLocalePath("/housing/" + item.id, locale)}
                  copy={housingCardCopy[locale]}
                  locale={locale}
                  timeZone={timeZone}
                />
              ))}
            </section>
          )}
          {!hasMarket && !seller.housing.length && <p className="seller-block">{t.empty}</p>}
        </div>
      </div>
      <div className="seller-mobile-action">{action}</div>
    </div>
  );
}
