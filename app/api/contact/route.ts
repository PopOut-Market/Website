import { LOCALES } from "@/lib/site-i18n";
import { FOOTER_CONTACT_EMAIL } from "@/lib/site-config";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const MAX_TITLE_LENGTH = 140;
const MAX_MAIN_LENGTH = 4000;

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function POST(req: NextRequest) {
  // Abuse guard: cap submissions per IP so the contact endpoint can't be used
  // to exhaust the SMTP quota or flood the inbox. Does not affect normal use.
  const rl = rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000);
  if (!rl.ok) {
    const res = NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
    res.headers.set("Retry-After", String(rl.retryAfterSec));
    return res;
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const body = payload as Record<string, unknown> | null;
  if (
    typeof body?.email !== "string" ||
    typeof body.title !== "string" ||
    typeof body.main !== "string" ||
    (body.locale != null && typeof body.locale !== "string")
  ) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const email = body.email.trim();
  const title = body.title.trim();
  const main = body.main.trim();
  const locale = body.locale?.trim() ?? "";
  if (/[\r\n]/.test(title) || (locale && !LOCALES.some(({ code }) => code === locale))) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!title || !main) {
    return NextResponse.json({ error: "Title and Main are required." }, { status: 400 });
  }
  if (title.length > MAX_TITLE_LENGTH || main.length > MAX_MAIN_LENGTH) {
    return NextResponse.json({ error: "Title or Main is too long." }, { status: 400 });
  }
  if (email.toLowerCase() !== FOOTER_CONTACT_EMAIL.toLowerCase()) {
    return NextResponse.json({ error: "Email field is invalid." }, { status: 400 });
  }

  const smtpHost = env("SMTP_HOST");
  const smtpPort = Number(env("SMTP_PORT") || "587");
  const smtpUser = env("SMTP_USER");
  const smtpPass = env("SMTP_PASS");
  const smtpFrom = env("SMTP_FROM") || `PopOut Market <${smtpUser}>`;
  const receiver = env("CONTACT_RECEIVER_EMAIL") || FOOTER_CONTACT_EMAIL;

  if (!smtpHost || !smtpPort || !smtpUser || !smtpPass) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const transport = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
  });

  const requestIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const submittedAt = new Date().toISOString();

  // The only unguarded await in this handler: an SMTP outage or a credential
  // change used to surface as an unhandled rejection with nothing in the logs.
  // No `error` string in the body — the client renders whatever it finds there
  // verbatim, so an English SMTP message would break out of the reader's locale.
  // Omitting it lets the form fall back to its own translated failure copy.
  try {
    await transport.sendMail({
      from: smtpFrom,
      to: receiver,
      replyTo: email,
      subject: `[PopOut Contact] ${title}`,
      text: [
        `Email: ${email}`,
        `Locale: ${locale || "unknown"}`,
        `SubmittedAt: ${submittedAt}`,
        `IP: ${requestIp}`,
        "",
        "Main:",
        main,
      ].join("\n"),
      html: `
        <h2>PopOut Contact Form</h2>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Locale:</strong> ${escapeHtml(locale || "unknown")}</p>
        <p><strong>SubmittedAt:</strong> ${escapeHtml(submittedAt)}</p>
        <p><strong>IP:</strong> ${escapeHtml(requestIp)}</p>
        <hr />
        <p><strong>Main:</strong></p>
        <p>${escapeHtml(main).replaceAll("\n", "<br />")}</p>
      `,
    });
  } catch {
    console.error("[contact] sendMail failed");
    return NextResponse.json({ ok: false }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
