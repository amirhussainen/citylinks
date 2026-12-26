import { NextResponse } from "next/server";
import { appendFile, mkdir } from "fs/promises";
import path from "path";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

type ContactBody = {
  name?: string;
  organization?: string;
  role?: string;
  email?: string;
  country?: string;
  inquiryType?: string;
  message?: string;
  orgType?: string;
  cityRegion?: string;
};

function required(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

async function persistSubmission(payload: Record<string, string>) {
  const dir = path.join(process.cwd(), "data");
  await mkdir(dir, { recursive: true });
  const line = `${JSON.stringify({ ...payload, receivedAt: new Date().toISOString() })}\n`;
  await appendFile(path.join(dir, "contact-submissions.jsonl"), line, "utf8");
}

async function sendMail(payload: Record<string, string>) {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || "info@citylinks.ir";
  const from = process.env.SMTP_FROM?.trim() || to;
  const port = Number(process.env.SMTP_PORT || "587");

  if (!host || !user || !pass) {
    return { sent: false as const, reason: "smtp_not_configured" };
  }

  const tlsServername = process.env.SMTP_TLS_SERVERNAME?.trim();
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    ...(tlsServername ? { tls: { servername: tlsServername } } : {}),
  });

  const subject = `[citylinks] ${payload.inquiryType || "Contact"} — ${payload.name}`;
  const text = [
    `Name: ${payload.name}`,
    `Organization: ${payload.organization}`,
    `Role: ${payload.role || "-"}`,
    `Email: ${payload.email}`,
    `Country: ${payload.country || "-"}`,
    `Inquiry: ${payload.inquiryType || "-"}`,
    `Org type: ${payload.orgType || "-"}`,
    `City/Region: ${payload.cityRegion || "-"}`,
    "",
    "Message:",
    payload.message,
  ].join("\n");

  await transporter.sendMail({
    from,
    to,
    replyTo: payload.email,
    subject,
    text,
  });

  return { sent: true as const };
}

export async function POST(request: Request) {
  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  if (!required(body.name) || !required(body.organization) || !required(body.email) || !required(body.message)) {
    return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }

  const payload = {
    name: body.name.trim(),
    organization: body.organization.trim(),
    role: (body.role || "").trim(),
    email: body.email.trim(),
    country: (body.country || "").trim(),
    inquiryType: (body.inquiryType || "").trim(),
    message: body.message.trim(),
    orgType: (body.orgType || "").trim(),
    cityRegion: (body.cityRegion || "").trim(),
  };

  try {
    await persistSubmission(payload);
  } catch (err) {
    console.error("contact persist failed", err);
    return NextResponse.json({ ok: false, error: "persist_failed" }, { status: 500 });
  }

  try {
    const mail = await sendMail(payload);
    return NextResponse.json({ ok: true, emailed: mail.sent });
  } catch (err) {
    console.error("contact mail failed", err);
    // Submission was saved; still treat as soft success so the form is usable.
    return NextResponse.json({ ok: true, emailed: false, warning: "mail_failed" });
  }
}
