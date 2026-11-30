import { SectionTabs } from "@/components/admin/section-tabs";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SectionTabs
      title="Team accounts"
      base="/admin-super/dashboard/team-accounts"
      tabs={{ accounts: "Accounts", inbox: "Inbox counts" }}
    >
      {children}
    </SectionTabs>
  );
}
