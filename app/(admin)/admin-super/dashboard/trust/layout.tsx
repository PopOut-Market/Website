import { SectionTabs } from "@/components/admin/section-tabs";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SectionTabs
      title="Trust & Safety"
      base="/admin-super/dashboard/trust"
      tabs={{ cases: "Cases", users: "Users", monitor: "Monitor", handbook: "운영 매뉴얼" }}
    >
      {children}
    </SectionTabs>
  );
}
