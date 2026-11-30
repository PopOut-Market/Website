import { TrustUser } from "@/components/admin/trust-user";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ case?: string }>;
}) {
  return <TrustUser id={(await params).id} fromCase={(await searchParams).case} />;
}
