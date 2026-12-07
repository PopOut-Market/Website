"use client";

import Link from "next/link";
import { Fragment } from "react";
import { INNER_MAX, SHELL_X } from "@/lib/site-config";
import type { Locale } from "@/lib/site-i18n";
import { toLocalePath } from "@/lib/site-locale-routing";
import type { WhyPopoutCopy } from "@/lib/why-popout-copy";
import { FreeDownloadLink } from "./free-download-link";
import { HomeTrustChip } from "./home-trust-chip";
import "./why-popout.css";

type Message = { text: string; stamp: string; mine?: boolean };

function Chat({
  messages,
  typing,
  notice,
}: {
  messages: Message[];
  typing?: string;
  notice?: string;
}) {
  return (
    <div className="why-chat">
      {messages.map(({ text, stamp, mine }) => (
        <div className={mine ? "why-message mine" : "why-message"} key={text}>
          <p className="why-bubble">{text}</p>
          <p className="why-stamp">{stamp}</p>
        </div>
      ))}
      {typing && (
        <div className="why-typing" role="img" aria-label={typing}>
          <i />
          <i />
          <i />
        </div>
      )}
      {notice && <p className="why-notice">{notice}</p>}
    </div>
  );
}

function Arrow() {
  return (
    <svg
      className="why-arrow"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}

function TrustComparison({ copy: c, locale }: { copy: WhyPopoutCopy; locale: Locale }) {
  const groups = [
    { title: c.pushesUp, signals: c.signals.slice(0, 3), sign: "+", tone: "why-positive" },
    { title: c.pullsDown, signals: c.signals.slice(3), sign: "−", tone: "why-negative" },
  ];
  return (
    <>
      <div className="why-comparison">
        <div className="why-ratings">
          <p className="why-label">{c.starRatings}</p>
          <span className="why-stars" aria-hidden="true">
            ★★★★★
          </span>
          <strong className="why-rating">{new Intl.NumberFormat(locale).format(4.9)}</strong>
          <p className="why-rating-caption">
            {c.everyone}
            <br />
            {c.willTheyShow}
          </p>
        </div>
        <span className="why-versus">{c.versus}</span>
        <div className="why-meter">
          <p className="why-label">{c.meterLabel}</p>
          <div className="why-examples">
            {[
              { score: 462, caption: c.keepsPrice },
              { score: 214, caption: c.noShows },
            ].map(({ score, caption }) => (
              <figure key={score}>
                <div className="why-chip">
                  <HomeTrustChip score={score} />
                </div>
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      <div className="why-signal-groups">
        {groups.map(({ title, signals, sign, tone }) => (
          <div key={title}>
            <h3 className="why-label">{title}</h3>
            <ul className="why-signals">
              {signals.map((signal) => (
                <li key={signal}>
                  <b aria-hidden="true" className={tone}>
                    {sign}
                  </b>
                  {signal}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

function DepositIcon({ step }: { step: number }) {
  const paths = [
    "M3 5h18v14H3z M3 10h18 M6 15h4",
    "M6 10h12v11H6z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3",
    "M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  ];
  return (
    <span className="why-icon">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={paths[step]} />
      </svg>
    </span>
  );
}

export function WhyPopoutPageContent({ copy: c, locale }: { copy: WhyPopoutCopy; locale: Locale }) {
  const clock = new Intl.DateTimeFormat(locale === "en" ? "en-AU" : locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
  const at = (hour: number, minute: number) =>
    clock.format(Date.UTC(2020, 0, 1, hour, minute)).replace(/\s+/g, " ");
  return (
    <article className={`why-page ${SHELL_X} pt-10 mobile:pt-6`}>
      <div className={`why-sections ${INNER_MAX}`}>
        <section className="why-block why-scene">
          <div className="why-text">
            <h1>{c.introTitle}</h1>
            <p>{c.station}</p>
            <p>
              <strong>{c.promise}</strong>
            </p>
          </div>
          <Chat
            messages={[
              { text: c.meeting, stamp: c.yesterday },
              { text: c.clocks, stamp: at(18, 2), mine: true },
              { text: c.coming, stamp: at(18, 20), mine: true },
              { text: c.hello, stamp: at(18, 34) + " · " + c.seen, mine: true },
            ]}
          />
        </section>
        <section className="why-block why-scene why-reverse">
          <div className="why-text">
            <h2>{c.depositTitle}</h2>
            <p>{c.stranger}</p>
            <p>{c.lost}</p>
          </div>
          <Chat
            messages={[
              { text: c.deposit, stamp: at(16, 12) },
              { text: c.ask, stamp: at(16, 15), mine: true },
              { text: c.refusal, stamp: at(16, 16) },
            ]}
            typing={c.typing}
            notice={c.sold}
          />
        </section>
        <section className="why-block why-bridge">
          <h2>
            {c.bridge}
            <br />
            {c.cause}
          </h2>
          <p>{c.built}</p>
        </section>
        <section className="why-block why-diagram">
          <h2>{c.trustTitle}</h2>
          <p>{c.trust}</p>
          <TrustComparison copy={c} locale={locale} />
        </section>
        <section className="why-block why-diagram">
          <h2>{c.bondTitle}</h2>
          <p>{c.bond}</p>
          <Link className="why-help" href={toLocalePath("/help/no-show-bond", locale)}>
            {c.help} <span aria-hidden="true">›</span>
          </Link>
          <div className="why-deposit-flow">
            {c.steps.map((step, i) => (
              <Fragment key={step.title}>
                <div className="why-step">
                  <DepositIcon step={i} />
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
                <Arrow />
              </Fragment>
            ))}
            <div className="why-outcomes">
              {c.outcomes.map((outcome, i) => (
                <div key={outcome.title} className={i === 0 ? "why-positive" : "why-negative"}>
                  <h3>{outcome.title}</h3>
                  <p>{outcome.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="why-block why-scene why-final">
          <div className="why-text">
            <h2>{c.finalTitle}</h2>
            <p>{c.trade}</p>
            <p>
              <strong>{c.closing}</strong>
            </p>
            <FreeDownloadLink className="why-download">{c.download}</FreeDownloadLink>
          </div>
          <Chat
            messages={[
              { text: c.meeting, stamp: c.yesterday },
              { text: c.clocks, stamp: at(17, 58), mine: true },
              { text: c.jacket, stamp: at(17, 59) },
            ]}
            notice={c.arrived}
          />
        </section>
      </div>
    </article>
  );
}
