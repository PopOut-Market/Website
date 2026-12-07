"use client";

import { BackNavLink } from "@/components/back-nav-link";
import { useSiteShell } from "@/components/site-chrome-context";
import { dateModifiedFor } from "@/lib/content-dates";
import { UpdatedOn } from "@/components/updated-on";

function ChildSafetySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="site-title text-gray-900">{title}</h2>
      <div className="site-body space-y-3 text-gray-700">
        {children}
      </div>
    </section>
  );
}

export function ChildSafetyPageContent() {
  const { t, localizePath } = useSiteShell();

  return (
    <section className="flex flex-1 flex-col py-6 sm:py-8">
      <div className="site-container site-prose space-y-6">
        <BackNavLink href={localizePath("/")}>{t.footerBackHome}</BackNavLink>

        <div className="site-panel border border-black/5 bg-white shadow-soft">
          <h1 className="site-h3 text-gray-900">
            Child Safety Standards
          </h1>
          <div className="site-meta mt-3 space-y-1 text-gray-600">
            <UpdatedOn iso={dateModifiedFor("/child-safety")} locale="en" className="" />
          </div>

          <p className="site-caption mt-3 italic text-gray-600">{t.legalEnglishAuthoritative}</p>

          <div className="mt-6 space-y-6">
            <div className="site-body space-y-3 text-gray-700">
              <p>
                PopOut Market has zero tolerance for child sexual abuse and exploitation (CSAE) and
                child sexual abuse material (CSAM). This page outlines our standards and procedures
                to keep our platform safe.
              </p>
            </div>

            <ChildSafetySection title="Our Commitment">
              <p>We prohibit any content, communication, or behaviour that:</p>
              <ul className="list-disc space-y-1 pl-6">
                <li>Sexualises minors in any way;</li>
                <li>Facilitates child grooming or exploitation;</li>
                <li>Shares, promotes, or solicits CSAM; or</li>
                <li>Endangers the safety or wellbeing of children.</li>
              </ul>
            </ChildSafetySection>

            <ChildSafetySection title="How We Prevent CSAE">
              <ul className="list-disc space-y-1 pl-6">
                <li>
                  <strong>Age requirement</strong>: PopOut Market is intended for users aged 18 and
                  over.
                </li>
                <li>
                  <strong>Account verification</strong>: Every account is verified with an
                  Australian mobile number and a one-time location check that confirms the
                  member&apos;s suburb and is then discarded, re-checked every 30 days.
                </li>
                <li>
                  <strong>Content moderation</strong>: We use automated and manual review to detect
                  prohibited content.
                </li>
                <li>
                  <strong>Restricted features</strong>: We do not allow content that targets minors.
                </li>
              </ul>
            </ChildSafetySection>

            <ChildSafetySection title="In-App Reporting">
              <p>Users can report child safety concerns directly in the app:</p>
              <ul className="list-disc space-y-1 pl-6">
                <li>Tap the report icon on any listing, chat, or profile;</li>
                <li>Select &quot;Child safety concern&quot; as the reason; and</li>
                <li>All reports are reviewed within 24 hours.</li>
              </ul>
            </ChildSafetySection>

            <ChildSafetySection title="Our Response">
              <p>Upon receiving a report involving CSAE or CSAM:</p>
              <ol className="list-decimal space-y-1 pl-6">
                <li>We immediately remove the content and suspend the involved account;</li>
                <li>We preserve relevant evidence in compliance with Australian law;</li>
                <li>
                  We report to the Australian Centre to Counter Child Exploitation (ACCCE) and other
                  relevant authorities as required; and
                </li>
                <li>We cooperate fully with law enforcement investigations.</li>
              </ol>
            </ChildSafetySection>

            <ChildSafetySection title="Legal Compliance">
              <p>PopOut Market complies with:</p>
              <ul className="list-disc space-y-1 pl-6">
                <li>The Australian Online Safety Act 2021;</li>
                <li>Mandatory reporting obligations under Australian law; and</li>
                <li>International standards for CSAE prevention.</li>
              </ul>
            </ChildSafetySection>

            <ChildSafetySection title="Contact">
              <p>For child safety concerns or questions about these standards:</p>
              <p>
                Email: sooyoung.j@popoutmarket.com.au
                <br />
                Response time: Within 48 hours
              </p>
              <p>For urgent reports involving immediate harm to a child, please contact:</p>
              <ul className="list-disc space-y-1 pl-6">
                <li>ACCCE: report.cybercrime.gov.au</li>
                <li>Australian Federal Police: 131 444 (emergency: 000)</li>
              </ul>
            </ChildSafetySection>
          </div>
        </div>
      </div>
    </section>
  );
}
