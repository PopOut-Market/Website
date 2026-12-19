import { notFound } from "next/navigation";
import { cache } from "react";
import { SellerPage } from "@/components/seller-page";
import { localeFromParams } from "@/lib/server-locale";
import { getPublicSeller } from "@/lib/supabase/public-seller";

export const dynamic = "force-dynamic";
const loadSeller = cache(getPublicSeller);
type Props = { params: Promise<{ locale: string; publicId: string }> };

export async function generateMetadata({ params }: Props) {
  const seller = await loadSeller((await params).publicId);
  return { title: seller?.nickname, robots: { index: false, follow: true } };
}

export default async function PublicSellerPage({ params }: Props) {
  const seller = await loadSeller((await params).publicId);
  if (!seller) notFound();
  return <SellerPage seller={seller} locale={await localeFromParams(params)} />;
}
