import { TrustUser } from "@/components/admin/trust-user";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ case?: string }>;
}) {
  const { id } = await params;
  const fromCase = (await searchParams).case;
  return <TrustUser key={id + "/" + (fromCase ?? "")} id={id} fromCase={fromCase} />;
}
