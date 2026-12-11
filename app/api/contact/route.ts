// app/api/contact/route.ts
// Receives the contact form and emails it to Gabo through Resend.
// Needs RESEND_API_KEY in Vercel. CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL are optional overrides.

import { Resend } from "resend";

export const runtime = "nodejs";

const DEFAULT_TO = "gabriel@argand.mx";
const DEFAULT_FROM = "Argand.mx <contacto@argand.mx>";

// Anything submitted faster than this after the page loaded is almost surely a bot.
const MIN_FILL_MS = 3000;

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

function clean(value: FormDataEntryValue | null, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function json(body: Record<string, unknown>, status: number) {
  return Response.json(body, { status });
}

export async function POST(request: Request) {
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return json({ ok: false, error: "invalid_body" }, 400);
  }

  // Honeypot: a hidden field real people never see or fill.
  // Pretend it worked so bots don't learn anything.
  if (clean(data.get("company"), 200) !== "") {
    return json({ ok: true }, 200);
  }

  const startedAt = Number(clean(data.get("started_at"), 20));
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return json({ ok: true }, 200);
  }

  const name = clean(data.get("name"), 200);
  const email = clean(data.get("email"), 320);
  const message = clean(data.get("message"), 5000);
  const lang = clean(data.get("lang"), 5) === "en" ? "en" : "es";

  if (!name || !message || !EMAIL_RE.test(email)) {
    return json({ ok: false, error: "invalid_fields" }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Contact form: RESEND_API_KEY is not set");
    return json({ ok: false, error: "not_configured" }, 500);
  }

  const to = process.env.CONTACT_TO_EMAIL || DEFAULT_TO;
  const from = process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM;

  const subject = `Nuevo mensaje de ${name.replace(/[\r\n]+/g, " ")} (argand.mx)`;
  const text = [
    `Nombre: ${name}`,
    `Correo: ${email}`,
    `Idioma del sitio: ${lang.toUpperCase()}`,
    "",
    message,
  ].join("\n");
  const html = `
    <p><strong>Nombre:</strong> ${escapeHtml(name)}<br>
    <strong>Correo:</strong> ${escapeHtml(email)}<br>
    <strong>Idioma del sitio:</strong> ${lang.toUpperCase()}</p>
    <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
  `;

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to: [to],
    replyTo: email,
    subject,
    text,
    html,
  });

  if (error) {
    console.error("Contact form: Resend error", error);
    return json({ ok: false, error: "send_failed" }, 502);
  }

  return json({ ok: true }, 200);
}
