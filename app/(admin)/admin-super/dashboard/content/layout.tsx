import { SectionTabs } from "@/components/admin/section-tabs";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SectionTabs
      title="Content"
      base="/admin-super/dashboard/content"
      tabs={{
        review: "Review",
        reports: "Reports",
        appeals: "Appeals",
        moderation: "Restrict & reinstate",
        photos: "Profile photos",
      }}
    >
      {children}
    </SectionTabs>
  );
}
