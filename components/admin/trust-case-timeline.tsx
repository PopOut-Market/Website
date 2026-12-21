"use client";
import { memo, useState, type ReactNode } from "react";
import {
  fmt,
  panel,
  type Arrival,
  type CaseDetail,
  type Location,
} from "@/lib/supabase/admin-trust";
import { systemMessageLabel } from "./trust-system-message";
import { reasonLabel } from "./reason-chip";
import { bondAmount, bondBuyer } from "./trust-case-bond";
import { MeetupMap, type MeetupPoint } from "./trust-meetup-map";

const eventDots = {
  action: "",
  meetup: "bg-red-600",
  bond: "bg-orange-500",
  system: "bg-slate-400",
};

const zone = { timeZone: "Australia/Melbourne" };
const clock = new Intl.DateTimeFormat("en-AU", {
  ...zone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const day = new Intl.DateTimeFormat("en-AU", {
  ...zone,
  weekday: "short",
  day: "numeric",
  month: "short",
});
const dayKey = new Intl.DateTimeFormat("en-AU", {
  ...zone,
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
function coordinates(point: Location): [number, number] | null {
  return point.lat != null && point.lng != null ? [point.lat, point.lng] : null;
}
function distance(a: [number, number], b: [number, number]) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((a[0] - b[0]) * rad) / 2) ** 2 +
    Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(((a[1] - b[1]) * rad) / 2) ** 2;
  return Math.round(12742000 * Math.asin(Math.sqrt(Math.min(1, h))));
}
function offsetLabel(ms: number) {
  const minutes = Math.round(Math.abs(ms) / 60000);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return (
    (minutes === 0 ? "" : ms < 0 ? "−" : "+") +
    (hours ? hours + "h" : "") +
    (hours && remainder ? " " : "") +
    (!hours || remainder ? remainder + "m" : "")
  );
}

export const CaseTimeline = memo(function CaseTimeline({ detail }: { detail: CaseDetail }) {
  const [chosen, choose] = useState("");
  const record = detail.no_show_record;
  const appointmentId = record?.appointment?.id ?? detail.appointment_id ?? chosen;
  const fallback = appointmentId
    ? detail.appointments.find((a) => a.id === appointmentId)
    : detail.appointments.at(-1);
  const meetup = record?.appointment ?? fallback;
  // Older case responses only contain check-ins for the selected appointment.
  const arrivals: (Arrival & { appointment_id: string | null })[] =
    detail.conversation_arrivals ??
    (record?.appointment
      ? record.arrivals.map(({ user, at, ...location }) => ({
          ...location,
          user_id: user,
          checked_at: at,
          appointment_id: record.appointment?.id ?? null,
        }))
      : (fallback?.arrivals ?? []).map((row) => ({
          ...row,
          appointment_id: fallback?.id ?? null,
        })));
  if (
    !detail.payments?.length &&
    !meetup &&
    !arrivals.length &&
    !detail.block_events?.length &&
    !record?.messages.length
  )
    return null;
  const report = record?.report;
  const reportAt = report?.at ?? detail.created_at;
  const start = meetup ? Date.parse(meetup.scheduled_at) : null;
  const meetDay = start === null ? null : dayKey.format(start);
  const history = [...detail.appointments].sort(
    (a, b) => Date.parse(a.proposed_at) - Date.parse(b.proposed_at),
  );
  function reference(id: string) {
    const index = history.findIndex((a) => a.id === id);
    return index < 0 ? "Linked meetup" : "Meetup " + (index + 1);
  }
  const subject = detail.subject;
  function actor(id: string | null) {
    if (id && id === detail.reporter?.id)
      return {
        name: detail.reporter.nickname || "Reporter",
        style: "text-sky-600",
        color: "#0284c7",
      };
    if (id && id === subject?.id)
      return { name: subject.nickname || "Reported", style: "text-violet-600", color: "#7c3aed" };
    return { name: "", style: "text-slate-600", color: "#64748b" };
  }
  const events: {
    stamp: number;
    user: string | null;
    text: ReactNode;
    kind: keyof typeof eventDots;
    name?: string;
  }[] = [];
  function add(
    at: string | null | undefined,
    user: string | null,
    text: ReactNode,
    name?: string,
    kind: keyof typeof eventDots = "action",
  ) {
    if (at) events.push({ stamp: Date.parse(at), user, text, kind, name });
  }
  const points: MeetupPoint[] = [];
  const spot = meetup && coordinates(meetup);
  if (spot && meetup)
    points.push({
      position: spot,
      label: meetup.label || "Meeting point",
      color: "#dc2626",
      meeting: true,
    });
  for (const a of history) {
    const title = reference(a.id) + (a.id === detail.appointment_id ? " (reported)" : "");
    const place = a.label ? " · " + a.label : "";
    add(
      a.proposed_at,
      a.proposer_id,
      "proposed " + title + place,
      actor(a.proposer_id).name || "Proposer",
    );
    add(
      a.accepted_at,
      a.recipient_id,
      "accepted " + title,
      actor(a.recipient_id).name || "Recipient",
    );
    add(
      a.declined_at,
      a.recipient_id,
      "declined " + title,
      actor(a.recipient_id).name || "Recipient",
    );
    add(
      a.cancelled_at,
      a.cancelled_by,
      "cancelled " + title,
      actor(a.cancelled_by).name || "System or unavailable user",
    );
    add(a.closed_at, null, title + " closed");
    for (const change of a.time_changes ?? []) {
      add(change.at, null, title + " changed from " + fmt(change.from) + " to " + fmt(change.to));
    }
    if (a.time_agreed_at && !a.time_changes?.length)
      add(a.time_agreed_at, null, title + " changed to " + fmt(a.scheduled_at));
    add(
      a.proposer_going_at,
      a.proposer_id,
      "tapped “I’m going” · " + title,
      actor(a.proposer_id).name || "Proposer",
    );
    add(
      a.recipient_going_at,
      a.recipient_id,
      "tapped “I’m going” · " + title,
      actor(a.recipient_id).name || "Recipient",
    );
    add(a.scheduled_at, null, title + " scheduled time · " + a.status + place, undefined, "meetup");
  }
  for (const payment of detail.payments ?? []) {
    add(
      payment.at,
      null,
      "PopOut Pay · " + bondAmount(payment.amount, true) + " · " + payment.state,
    );
    for (const entry of payment.reviews)
      add(
        entry.at,
        null,
        entry.action === "refund_review" ? "Refund review requested" : "Dispute review requested",
      );
  }
  const bond = detail.bond;
  if (
    bond &&
    (bond.capture_before ||
      bond.captured_at ||
      ["held", "reported", "charged", "collecting"].includes(bond.state))
  ) {
    const buyerId = record?.consent[0]?.buyer_id ?? null;
    if (!bond.deferred_charge)
      add(
        bond.scheduled_at,
        buyerId,
        <>
          {bondAmount(bond.amount)} held on{" "}
          <strong className={actor(buyerId).style}>{bondBuyer(detail)}</strong>’s card
        </>,
        "",
        "bond",
      );
    add(
      bond.captured_at,
      buyerId,
      <>
        {bondAmount(bond.amount)} charged to{" "}
        <strong className={actor(buyerId).style}>{bondBuyer(detail)}</strong>’s card
      </>,
      "",
      "bond",
    );
  }
  for (const check of arrivals) {
    const point = coordinates(check);
    const context = check.appointment_id ? reference(check.appointment_id) : "No linked meetup";
    const accuracy = check.accuracy_m == null ? "" : " · ±" + check.accuracy_m + " m";
    const person = actor(check.user_id);
    const name = person.name || "Unavailable user";
    add(
      check.checked_at,
      check.user_id,
      "checked in · " +
        context +
        accuracy +
        (point && spot && check.appointment_id === meetup?.id
          ? " · " + distance(point, spot) + " m from the spot"
          : ""),
      name,
    );
    if (point)
      points.push({
        position: point,
        color: person.color,
        accuracy: check.accuracy_m,
        label: name + " · " + context + " · " + fmt(check.checked_at) + accuracy,
      });
  }
  for (const event of detail.block_events ?? []) {
    add(
      event.at,
      event.actor,
      event.blocked ? "blocked the other person" : "unblocked the other person",
      actor(event.actor).name,
    );
  }
  const messages = record?.messages.filter((m) => m.type !== "appointment") ?? [];
  for (const m of messages) {
    if (m.type === "system") {
      // The appointment data already supplies the named check-in and going events.
      if (m.text === "__APPOINTMENT_ARRIVED__" || m.text === "__APPOINTMENT_GOING__") continue;
      add(
        m.at,
        null,
        <span className="text-slate-600">{systemMessageLabel(m.text)}</span>,
        "",
        "system",
      );
      continue;
    }
    add(
      m.at,
      m.actor,
      m.type === "text" && m.text ? (
        <span className="text-slate-600">“{m.text}”</span>
      ) : m.type === "image" ? (
        "Photo"
      ) : (
        m.text || m.type
      ),
      (actor(m.actor).name || "System") + (m.sender_only ? " · Sender only · Not delivered" : ""),
    );
  }
  const reasons = report?.reasons ?? detail.reasons;
  add(
    reportAt,
    detail.reporter?.id ?? null,
    reasons.length
      ? "reported a " + reasonLabel(reasons[0], detail.case_key).toLowerCase()
      : "filed a report",
    detail.reporter?.nickname || "Reporter",
  );
  events.sort((a, b) => a.stamp - b.stamp);
  const subjectChecks = arrivals.filter((a) => subject && a.user_id === subject.id);
  const lastMessage =
    subject &&
    messages
      .filter((m) => m.type !== "system" && m.actor === subject.id)
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
  const showSummary = reasons.some((reason) =>
    ["no_show", "turned_up_late", "late_cancel", "last_minute_cancel"].includes(reason),
  );
  const summary = [
    subjectChecks.length
      ? subjectChecks.length +
        (subjectChecks.length === 1 ? " check-in" : " check-ins") +
        " in this chat"
      : "no recorded check-in in this chat",
  ];
  if (record && subject)
    summary.push(
      lastMessage
        ? "last message " +
            fmt(lastMessage.at) +
            (lastMessage.sender_only ? " (not delivered)" : "")
        : "no messages",
    );
  return (
    <section className={panel}>
      <div>
        <h3 className="font-semibold">What happened</h3>
        <p className="text-sm text-slate-600">
          {meetup
            ? "Times in the second column are relative to " + reference(meetup.id) + "."
            : "Conversation check-ins and report time."}
        </p>
      </div>
      {!detail.appointment_id && !record?.appointment && detail.appointments.length > 1 && (
        <label>
          Meetup{" "}
          <select value={meetup?.id} onChange={(e) => choose(e.target.value)}>
            {detail.appointments.map((a) => (
              <option key={a.id} value={a.id}>
                {fmt(a.scheduled_at)} · {a.status}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {points.length > 0 && <MeetupMap points={points} />}
        <div className="min-w-0 space-y-2">
          {events.map((event, i) => {
            const date = dayKey.format(event.stamp);
            const person = actor(event.user);
            const name = event.name ?? person.name;
            return (
              <div key={i}>
                {(i === 0 || dayKey.format(events[i - 1].stamp) !== date) && (
                  <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                    {day.format(event.stamp).replace(",", "")}
                  </h4>
                )}
                <div
                  className={
                    "grid grid-cols-[4.1rem_3.6rem_0.5rem_minmax(0,1fr)] items-baseline gap-1.5 rounded px-1 py-1 text-sm " +
                    (event.kind === "meetup" ? "bg-red-50 font-semibold" : "")
                  }
                >
                  <time className="text-xs tabular-nums">{clock.format(event.stamp)}</time>
                  <span className="text-xs tabular-nums text-slate-500">
                    {start !== null && date === meetDay ? offsetLabel(event.stamp - start) : ""}
                  </span>
                  <span
                    aria-hidden
                    className={"size-2 rounded-full " + eventDots[event.kind]}
                    style={event.kind === "action" ? { backgroundColor: person.color } : undefined}
                  />
                  <span className="whitespace-pre-wrap break-words">
                    {name && <strong className={person.style}>{name} </strong>}
                    {event.text}
                  </span>
                </div>
              </div>
            );
          })}
          {detail.bond?.state === "released" && !detail.bond.deferred_charge && (
            <div className="grid grid-cols-[4.1rem_3.6rem_0.5rem_minmax(0,1fr)] items-baseline gap-1.5 px-1 py-1 text-sm">
              <span className="col-span-2 text-xs text-slate-500">Time unavailable</span>
              <span aria-hidden className="size-2 rounded-full bg-orange-500" />
              <span>
                {bondAmount(detail.bond.amount)} hold released from{" "}
                <strong className={actor(record?.consent[0]?.buyer_id ?? null).style}>
                  {bondBuyer(detail)}
                </strong>
                ’s card
              </span>
            </div>
          )}
        </div>
      </div>
      {showSummary && subject && (
        <p className="border-t border-slate-200 pt-2 text-sm">
          <strong className="text-violet-600">{subject.nickname || "Reported"}:</strong>{" "}
          {summary.join(", ")}
        </p>
      )}
    </section>
  );
});
