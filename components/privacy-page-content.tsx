"use client";

import { BackNavLink } from "@/components/back-nav-link";
import { useSiteShell } from "@/components/site-chrome-context";
import { INNER_MAX, SHELL_X } from "@/lib/site-config";

function PrivacySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-gray-700 sm:text-[0.95rem]">
        {children}
      </div>
    </section>
  );
}

export function PrivacyPageContent() {
  const { t, localizePath } = useSiteShell();

  return (
    <section className={`${SHELL_X} flex flex-1 flex-col py-6 sm:py-8`}>
      <div className={`${INNER_MAX} space-y-6`}>
        <BackNavLink href={localizePath("/")}>{t.footerBackHome}</BackNavLink>

        <div className="rounded-2xl border border-black/5 bg-white p-5 shadow-soft sm:p-7">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Application Privacy Policy
          </h1>
          <div className="mt-3 space-y-1 text-sm text-gray-600">
            <p>POPOUT MARKET PTY LTD</p>
            <p>ACN 696 464 945</p>
            <p>Effective Date: 19 December 2026</p>
            <p>Version: 1.8</p>
          </div>

          <p className="mt-3 text-xs italic text-gray-600">{t.legalEnglishAuthoritative}</p>

          <div className="mt-6 space-y-6">
            <PrivacySection title="Overview">
              <p>
                POPOUT MARKET PTY LTD (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is
                committed to protecting your privacy and handling personal information in accordance
                with the Privacy Act 1988 (Cth) and the Australian Privacy Principles (APPs).
              </p>
              <p>
                This Privacy Policy explains how we collect, use, disclose and store your personal
                information when you use the PopOut app, this website, and related services.
              </p>
            </PrivacySection>

            <PrivacySection title="Anonymity and Pseudonymity">
              <p>
                Where practicable, you may interact with us using a pseudonym, such as a nickname
                displayed on your public profile.
              </p>
              <p>
                However, because PopOut is designed as a secure local marketplace, we require
                certain identifying information, including a verified phone number and verified
                suburb, to support user safety, fraud prevention and trusted transactions. For that
                reason, full anonymity is not available when creating and using an account.
              </p>
            </PrivacySection>

            <PrivacySection title="What Personal Information We Collect">
              <p>We may collect the following categories of personal information:</p>
              <ul className="list-disc space-y-1 pl-5">
                {/* Corrected 2026-08-21. This previously read "your name, email address and
                    phone number". PopOut authentication is an Australian mobile number plus a
                    one-time SMS code and nothing else — there is no email field, no password
                    and no legal-name field on an account. Overstating collection is the safe
                    direction for privacy law but it contradicted the sentence two paragraphs
                    up, which correctly says "verified phone number and verified suburb". */}
                <li>
                  Identity and contact information, limited to a verified Australian mobile number.
                  PopOut accounts have no email address, no password and no legal name;
                </li>
                <li>
                  Account and profile information, including your suburb verification status and
                  profile nickname;
                </li>
                <li>
                  Marketplace content, such as listing text, listing images, descriptions and chat
                  messages;
                </li>
                <li>
                  Location information used to verify your suburb and show nearby distances, and, if
                  you check in, your coordinates, location accuracy and check-in time;
                </li>
                <li>
                  Technical information, such as IP address, device identifiers, crash logs and app
                  usage diagnostics; and
                </li>
                <li>
                  Communications and support information, including messages you send to us and
                  records of complaints or support requests.
                </li>
              </ul>
            </PrivacySection>

            <PrivacySection title="How We Collect Personal Information">
              <p>We collect personal information from two main sources:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Directly from you, when you create an account, submit listings, upload photos,
                  send messages, contact support or otherwise use the application; and
                </li>
                <li>
                  Automatically from your device or application use, including technical data
                  collected through our service providers and temporary GPS access used for suburb
                  verification.
                </li>
              </ul>
            </PrivacySection>

            <PrivacySection title="Website, Contact Form and Cookies">
              <p>This Privacy Policy also applies to our website at www.popoutmarket.com.au.</p>
              <p>
                When you use the contact form on our website, we collect the message content you
                submit, together with your IP address, the page language and a timestamp. We use
                this information to receive, review and respond to your enquiry. The message is
                delivered to us by email through a third-party email (SMTP) provider, and we retain
                the resulting email for as long as reasonably necessary to handle your enquiry and
                keep records of our communications.
              </p>
              <p>
                Our website uses a single functional cookie, &quot;popout_locale&quot;, which
                remembers your preferred language for up to 12 months. It is strictly necessary for
                the multilingual website to work and is not used for advertising, analytics or
                tracking.
              </p>
              <p>
                We use Plausible Analytics to count visits to the website. It sets no cookies and
                stores nothing on your device. When you open a page, Plausible receives your IP
                address and browser details, uses them in the moment to estimate your country,
                region and city and to count you as one visitor for that day, and does not store
                them; one day&apos;s count cannot be linked to the next. We see only totals, such as
                how many people viewed a page, which website or app they came from, and what kind of
                device they used. Plausible processes this data in the European Union. We do not use
                advertising trackers on the website.
              </p>
            </PrivacySection>

            <PrivacySection title="Location Verification and Check-ins">
              <p>
                To support a local and trusted marketplace, we request GPS access approximately
                every 30 days for around 10 seconds to verify your suburb.
              </p>
              <p>
                We delete the coordinates used for suburb verification immediately after
                verification and keep your verified suburb name.
              </p>
              <p>
                Checking in is optional. Sending a message alone does not start a check-in. When you
                choose to check in, we request a fresh location reading. It may be precise or
                approximate depending on your device and permissions.
              </p>
              <p>
                For each successful check-in, we store the coordinates, accuracy and time in a
                record linked to your account. We use this record to document your arrival and help
                review meetup reports. The other person may see your arrival time, but we do not
                share your check-in coordinates or accuracy with them.
              </p>
              <p>
                Our daily cleanup removes unlinked check-ins once they are 30 days old. For a
                check-in linked to a Secondhand meetup, we count 30 days from the later of the
                scheduled meetup and the check-in. For a linked rental inspection, we count 30 days
                from the scheduled inspection. For Secondhand meetups only, an evaluation or trade
                dispute tied directly to the appointment can extend this period. We keep the record
                while that case awaits review and for at least 30 days after the decision. A general
                user report or a negative trade review alone does not extend it.
              </p>
              <p>
                For no-show bond decisions, we may keep the account identifier, check-in time and
                accuracy, without the check-in coordinates, in the decision record after the
                original location reading is deleted. For a no-show bond dispute, we may send the
                buyer’s and seller’s check-in times to Stripe as evidence for the card issuer. For
                an in-app item payment, we may keep a separate arrival summary with the listing
                details and photos for 180 days from the start of the payment authorisation attempt.
                The summary records each person’s role, check-in time and, when we can tell, whether
                they were within 200 metres of the agreed place. It accounts for location accuracy.
                We do not copy the check-in coordinates into this summary. These evidence records
                are separate from the original location readings.
              </p>
            </PrivacySection>

            <PrivacySection title="Why We Collect, Hold and Use Personal Information">
              <p>We collect, hold and use personal information for purposes including to:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>provide and operate the PopOut app;</li>
                <li>create and manage user accounts;</li>
                <li>verify user identity and suburb location;</li>
                <li>
                  record arrivals and review reports about meetups when you choose to check in;
                </li>
                <li>facilitate local transactions between users;</li>
                <li>detect, prevent and investigate fraud, misuse and security issues;</li>
                <li>generate, translate and moderate marketplace content;</li>
                <li>communicate with you about your account, transactions or support requests;</li>
                <li>send marketing communications where you have given consent; and</li>
                <li>comply with legal, regulatory and record-keeping obligations.</li>
              </ul>
            </PrivacySection>

            <PrivacySection title="AI Features and Automated Decision-Making">
              <p>
                We use third-party AI service providers, including OpenAI and Anthropic, to support
                features such as listing generation, translation and content moderation.
              </p>
              <p>
                Where practicable, we take steps to minimise the personal information sent to those
                providers. For example, personal identifiers such as phone numbers are removed
                before content is processed where this is reasonably possible.
              </p>
              <p>
                We require these providers, under our contractual arrangements, not to use your
                content to train their general models.
              </p>
              <p>
                We also use automated systems to help detect fraud and moderate listings. In some
                cases, these systems may suspend or hide listings that are flagged as suspicious or
                non-compliant.
              </p>
              <p>
                If an automated decision significantly affects your account or access to our
                services, you may request an explanation and human review by contacting
                privacy@popoutmarket.com.au. We aim to respond within 5 business days.
              </p>
            </PrivacySection>

            <PrivacySection title="Marketing Communications">
              <p>
                We will only send you promotional communications where you have given your prior
                express consent, or where otherwise permitted by law.
              </p>
              <p>
                You may opt out of marketing communications at any time through the application
                settings or, where applicable, by replying STOP to an SMS message. We aim to process
                opt-out requests within 5 business days.
              </p>
            </PrivacySection>

            <PrivacySection title="Disclosure of Personal Information and Overseas Recipients">
              <p>
                We may disclose personal information to third-party service providers who help us
                operate the application and deliver our services.
              </p>
              <p>This may include the following overseas recipients:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>
                  Twilio (United States), for SMS one-time password verification using your phone
                  number;
                </li>
                <li>
                  OpenAI and Anthropic (United States), for processing listing content or chat
                  content used in AI-supported generation, translation or moderation;
                </li>
                <li>
                  Plausible Analytics (European Union), for counting visits to our website, as
                  described under &quot;Website, Contact Form and Cookies&quot;; and
                </li>
                <li>
                  Supabase, for hosting, database and related infrastructure services. While primary
                  data storage is intended to be located in Sydney, Australia, some support,
                  administration or related service functions may involve overseas access or
                  processing.
                </li>
              </ul>
              <p>
                We take reasonable steps to ensure overseas recipients handle personal information
                in a manner consistent with the APPs, including by implementing contractual
                protections and security safeguards such as encryption in transit and at rest.
              </p>
            </PrivacySection>

            <PrivacySection title="Data Security and Breach Response">
              <p>
                We take reasonable technical and organisational steps to protect personal
                information from misuse, interference, loss, unauthorised access, modification and
                disclosure.
              </p>
              <p>
                We maintain an incident response process to identify, contain, investigate and
                remediate security incidents.
              </p>
              <p>
                If we become aware of an eligible data breach that is likely to result in serious
                harm, we will notify affected individuals and the Office of the Australian
                Information Commissioner (OAIC) as required under the Notifiable Data Breaches
                scheme.
              </p>
            </PrivacySection>

            <PrivacySection title="Data Retention">
              <p>
                We retain personal information only for as long as reasonably necessary for our
                functions and legal obligations. Our current retention practices include:
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Suburb verification logs: membership duration plus 1 year;</li>
                <li>
                  Original check-in records and separate payment evidence follow the separate
                  retention periods described under Location Verification and Check-ins;
                </li>
                <li>Transaction and dispute records: 7 years;</li>
                <li>Fraud investigation records: 3 years after closure;</li>
                <li>Chat history: 1 year after exchange; and</li>
                <li>Technical logs (IP address and device identifiers): 90 days.</li>
              </ul>
              <p>
                When personal information is no longer required, we take reasonable steps to delete
                or de-identify it, unless we are required or authorised by law to retain it.
              </p>
            </PrivacySection>

            <PrivacySection title="Access and Correction">
              <p>
                You may request access to the personal information we hold about you and request
                correction of inaccurate, incomplete or out-of-date information by contacting
                privacy@popoutmarket.com.au.
              </p>
              <p>
                Before actioning certain requests, we may need to verify your identity to protect
                your privacy and the security of your account.
              </p>
            </PrivacySection>

            <PrivacySection title="Complaints">
              <p>
                If you have a privacy complaint, you can contact us at privacy@popoutmarket.com.au.
              </p>
              <p>
                We aim to acknowledge privacy complaints within 7 business days and provide a
                substantive response within 30 days.
              </p>
              <p>
                If you are not satisfied with our response, you may contact the Office of the
                Australian Information Commissioner (OAIC) through its website.
              </p>
            </PrivacySection>

            <PrivacySection title="Changes to This Privacy Policy">
              <p>We may update this Privacy Policy from time to time.</p>
              <p>
                If we make a material change, we will notify users through the application, by
                email, or by other appropriate means at least 30 days before the change takes
                effect, where practicable.
              </p>
            </PrivacySection>

            <PrivacySection title="Contact Us">
              <p>For privacy questions, requests or complaints, please contact:</p>
              <p>
                Privacy Officer
                <br />
                POPOUT MARKET PTY LTD
                <br />
                Email: privacy@popoutmarket.com.au
              </p>
            </PrivacySection>
          </div>
        </div>
      </div>
    </section>
  );
}
