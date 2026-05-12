import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

interface RsvpPayload {
  name: string;
  email: string;
  attendance: "yes" | "no";
  dietary?: string;
  message?: string;
}

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: RsvpPayload;
  try {
    body = (await request.json()) as RsvpPayload;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const attendance = body.attendance === "yes" ? "yes" : body.attendance === "no" ? "no" : "";
  const dietary = String(body.dietary ?? "").trim();
  const message = String(body.message ?? "").trim();

  if (!name || !email || !attendance) {
    return NextResponse.json(
      { error: "Faltan campos requeridos." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Email con formato inválido." },
      { status: 400 },
    );
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.SMTP_TO ?? user;
  const from = process.env.SMTP_FROM ?? user;

  if (!host || !user || !pass) {
    // Allow the form to be tested before SMTP creds are configured.
    if (process.env.NODE_ENV !== "production") {
      console.warn("[rsvp] SMTP not configured; logging payload only.", {
        name,
        email,
        attendance,
        dietary,
        message,
      });
      return NextResponse.json({ ok: true, dryRun: true });
    }
    return NextResponse.json(
      { error: "El servicio de correo no está configurado." },
      { status: 503 },
    );
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const attendanceLabel = attendance === "yes" ? "Asistirá" : "No podrá asistir";
  const subject = `[RSVP Boda] ${attendanceLabel} — ${name}`;

  const text = [
    `Nueva confirmación recibida.`,
    ``,
    `Nombre:     ${name}`,
    `Email:      ${email}`,
    `Asistencia: ${attendanceLabel}`,
    dietary ? `Alergias:   ${dietary}` : null,
    message ? `\nMensaje:\n${message}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family:Georgia,serif;background:#161405;color:#e9e3c7;padding:32px;">
      <h1 style="font-style:italic;color:#cdc991;margin:0 0 8px;">Jorge &amp; Maria</h1>
      <p style="color:#c8c7b6;margin:0 0 24px;">Nueva confirmación de asistencia.</p>
      <table style="width:100%;border-collapse:collapse;font-size:15px;">
        <tr><td style="padding:8px 0;color:#cdc991;width:140px;">Nombre</td><td>${escapeHtml(name)}</td></tr>
        <tr><td style="padding:8px 0;color:#cdc991;">Email</td><td>${escapeHtml(email)}</td></tr>
        <tr><td style="padding:8px 0;color:#cdc991;">Asistencia</td><td>${attendanceLabel}</td></tr>
        ${dietary ? `<tr><td style="padding:8px 0;color:#cdc991;vertical-align:top;">Alergias</td><td>${escapeHtml(dietary)}</td></tr>` : ""}
        ${message ? `<tr><td style="padding:8px 0;color:#cdc991;vertical-align:top;">Mensaje</td><td>${escapeHtml(message).replace(/\n/g, "<br/>")}</td></tr>` : ""}
      </table>
    </div>
  `;

  try {
    await transporter.sendMail({
      from,
      to,
      replyTo: email,
      subject,
      text,
      html,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[rsvp] sendMail failed", err);
    return NextResponse.json(
      { error: "No pudimos enviar tu confirmación. Inténtalo de nuevo." },
      { status: 502 },
    );
  }
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
