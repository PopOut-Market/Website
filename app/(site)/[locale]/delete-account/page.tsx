import type { Metadata } from "next";

// Store-compliance utility page — keep it out of the index.
export const metadata: Metadata = {
  title: "Delete Your Account",
  robots: { index: false, follow: true },
};

export default function DeleteAccountPage() {
  return (
    <main className="site-container site-prose py-6">
      <p className="site-body text-gray-900">
        To delete your account, open the PopOut app and go to Profile → Manage account → Delete
        account. If you no longer have access to the app, email us at{" "}
        <a className="underline" href="mailto:contact@popoutmarket.com.au">
          contact@popoutmarket.com.au
        </a>{" "}
        to request deletion.
      </p>
    </main>
  );
}

export { localeStaticParams as generateStaticParams } from "@/lib/locale-static-params";
export const dynamic = "force-static";
