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

const WEDDING = {
  groom: "Jorge",
  bride: "Maria",
  monogram: "J & M",
  dateLong: "7 de julio de 2027",
  city: "Buenos Aires, Argentina",
  ceremony: { time: "18:00 hrs", place: "Salón Principal" },
  reception: { time: "Hasta las 02:00 hrs", place: "Salones de Gala" },
  venue: {
    name: "Salón Del Carmen",
    addressLine: "Raquel Español 325, B1875 Wilde",
    province: "Provincia de Buenos Aires",
    mapsQuery: "Raquel Español 325, B1875 Wilde, Buenos Aires",
  },
  dressCode: "Formal de Etiqueta",
  rsvpBy: "1 de mayo de 2027",
  // Buenos Aires (UTC-3, sin DST). Ceremonia 18:00 local = 21:00 UTC.
  // Recepción termina 02:00 del día siguiente = 05:00 UTC.
  calendar: {
    startUtc: "20270707T210000Z",
    endUtc: "20270708T050000Z",
  },
};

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

  // ── Email 1: notify the hosts ────────────────────────────────────────────
  const hostSubject = `[RSVP Boda] ${attendanceLabel} — ${name}`;
  const hostText = [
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

  const hostHtml = `
    <div style="font-family:Georgia,serif;background:#161405;color:#e9e3c7;padding:32px;">
      <h1 style="font-style:italic;color:#cdc991;margin:0 0 8px;">${WEDDING.groom} &amp; ${WEDDING.bride}</h1>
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

  // ── Email 2: confirmation to the guest ───────────────────────────────────
  const guestSubject =
    attendance === "yes"
      ? `Tu lugar está reservado · ${WEDDING.groom} & ${WEDDING.bride}`
      : `Gracias por avisarnos · ${WEDDING.groom} & ${WEDDING.bride}`;
  const guestText = buildGuestText(name, attendance);
  const guestHtml = buildGuestHtml(name, attendance);

  const guestAttachments =
    attendance === "yes"
      ? [
          {
            filename: "boda.ics",
            content: buildIcs({ guestEmail: email, organizerEmail: String(from) }),
            contentType: "text/calendar; charset=utf-8; method=PUBLISH",
          },
        ]
      : undefined;

  try {
    await Promise.all([
      transporter.sendMail({
        from,
        to,
        replyTo: email,
        subject: hostSubject,
        text: hostText,
        html: hostHtml,
      }),
      transporter.sendMail({
        from,
        to: email,
        replyTo: to,
        subject: guestSubject,
        text: guestText,
        html: guestHtml,
        attachments: guestAttachments,
      }),
    ]);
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

function buildGuestText(name: string, attendance: "yes" | "no" | "") {
  if (attendance === "yes") {
    return [
      `${WEDDING.groom} & ${WEDDING.bride}`,
      ``,
      `Querido/a ${name},`,
      ``,
      `Tu confirmación ha sido recibida. Gracias por acompañarnos en el día más importante de nuestras vidas — guardamos tu lugar con todo nuestro cariño.`,
      ``,
      `─ Detalles del evento ─`,
      `Fecha:        ${WEDDING.dateLong}`,
      `Ciudad:       ${WEDDING.city}`,
      `Ceremonia:    ${WEDDING.ceremony.time} · ${WEDDING.ceremony.place}`,
      `Recepción:    ${WEDDING.reception.time} · ${WEDDING.reception.place}`,
      `Lugar:        ${WEDDING.venue.name}`,
      `Dirección:    ${WEDDING.venue.addressLine}, ${WEDDING.venue.province}`,
      `Vestimenta:   ${WEDDING.dressCode}`,
      ``,
      `Mapa: https://www.google.com/maps?q=${encodeURIComponent(WEDDING.venue.mapsQuery)}`,
      ``,
      `Con todo nuestro amor,`,
      `${WEDDING.groom} & ${WEDDING.bride}`,
    ].join("\n");
  }
  return [
    `${WEDDING.groom} & ${WEDDING.bride}`,
    ``,
    `Querido/a ${name},`,
    ``,
    `Gracias por avisarnos. Sentiremos mucho tu ausencia, pero te tendremos presente en este día tan especial. Te enviamos un abrazo enorme.`,
    ``,
    `Con cariño,`,
    `${WEDDING.groom} & ${WEDDING.bride}`,
  ].join("\n");
}

function buildGuestHtml(name: string, attendance: "yes" | "no" | "") {
  const mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(WEDDING.venue.mapsQuery)}`;
  const safeName = escapeHtml(name);

  const eyebrow = attendance === "yes" ? "Tu lugar está reservado" : "Confirmación recibida";
  const headline =
    attendance === "yes"
      ? "Gracias por acompañarnos"
      : "Te extrañaremos en ese día";
  const bodyCopy =
    attendance === "yes"
      ? `Hemos guardado tu lugar con todo nuestro cariño. Será un honor celebrar con vos este nuevo capítulo de nuestra historia.`
      : `Gracias por avisarnos. Sentiremos tu ausencia, pero te tendremos presente. Te mandamos un abrazo enorme.`;

  const detailsCard =
    attendance === "yes"
      ? `
        <!-- DETAILS CARD -->
        <tr><td style="padding:0 32px 32px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#1e1c0b;border:1px solid rgba(205,201,145,0.32);border-radius:2px;">
            <tr><td style="padding:32px 28px;text-align:center;">
              <p style="margin:0 0 12px;font-family:'Libre Caslon Text',Georgia,serif;font-size:11px;letter-spacing:0.4em;text-transform:uppercase;color:rgba(205,201,145,0.8);">El día</p>
              <p style="margin:0 0 4px;font-family:Georgia,serif;font-style:italic;font-size:26px;color:#cdc991;">${WEDDING.dateLong}</p>
              <p style="margin:0;font-family:'Libre Caslon Text',Georgia,serif;font-size:14px;color:#c8c7b6;">${WEDDING.city}</p>

              ${hairline()}

              <p style="margin:0 0 6px;font-family:'Libre Caslon Text',Georgia,serif;font-size:11px;letter-spacing:0.4em;text-transform:uppercase;color:rgba(205,201,145,0.8);">Ceremonia</p>
              <p style="margin:0 0 4px;font-family:Georgia,serif;font-style:italic;font-size:22px;color:#e9e3c7;">${WEDDING.ceremony.time}</p>
              <p style="margin:0 0 20px;font-family:'Libre Caslon Text',Georgia,serif;font-size:14px;color:#c8c7b6;">${WEDDING.ceremony.place}</p>

              <p style="margin:0 0 6px;font-family:'Libre Caslon Text',Georgia,serif;font-size:11px;letter-spacing:0.4em;text-transform:uppercase;color:rgba(205,201,145,0.8);">Recepción</p>
              <p style="margin:0 0 4px;font-family:Georgia,serif;font-style:italic;font-size:22px;color:#e9e3c7;">${WEDDING.reception.time}</p>
              <p style="margin:0;font-family:'Libre Caslon Text',Georgia,serif;font-size:14px;color:#c8c7b6;">${WEDDING.reception.place}</p>

              ${hairline()}

              <p style="margin:0 0 6px;font-family:'Libre Caslon Text',Georgia,serif;font-size:11px;letter-spacing:0.4em;text-transform:uppercase;color:rgba(205,201,145,0.8);">El lugar</p>
              <p style="margin:0 0 4px;font-family:Georgia,serif;font-style:italic;font-size:22px;color:#cdc991;">${WEDDING.venue.name}</p>
              <p style="margin:0 0 2px;font-family:'Libre Caslon Text',Georgia,serif;font-size:14px;color:#c8c7b6;font-style:italic;">${WEDDING.venue.addressLine}</p>
              <p style="margin:0 0 18px;font-family:'Libre Caslon Text',Georgia,serif;font-size:12px;color:rgba(200,199,182,0.7);">${WEDDING.venue.province}</p>

              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td style="border-radius:2px;background-color:#480202;">
                <a href="${mapsUrl}" target="_blank" rel="noopener" style="display:inline-block;padding:14px 28px;font-family:Georgia,serif;font-style:italic;font-size:15px;color:#e9e3c7;text-decoration:none;border:1px solid #cdc991;border-radius:2px;letter-spacing:0.05em;">Ver ubicación en el mapa</a>
              </td></tr></table>

              ${hairline()}

              <p style="margin:0 0 6px;font-family:'Libre Caslon Text',Georgia,serif;font-size:11px;letter-spacing:0.4em;text-transform:uppercase;color:rgba(205,201,145,0.8);">Vestimenta</p>
              <p style="margin:0;font-family:Georgia,serif;font-style:italic;font-size:20px;color:#e9e3c7;">${WEDDING.dressCode}</p>
            </td></tr>
          </table>
        </td></tr>

        <!-- TIP -->
        <tr><td style="padding:0 32px 32px;text-align:center;">
          <p style="margin:0;font-family:Georgia,serif;font-style:italic;font-size:14px;color:rgba(200,199,182,0.75);line-height:1.7;">
            Te sugerimos llegar 30 minutos antes de la ceremonia.<br/>El predio cuenta con estacionamiento disponible.
          </p>
        </td></tr>`
      : "";

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${escapeHtml(WEDDING.groom)} &amp; ${escapeHtml(WEDDING.bride)}</title>
</head>
<body style="margin:0;padding:0;background-color:#161405;">
  <!-- Preheader -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${attendance === "yes" ? `Tu lugar para nuestra boda el ${WEDDING.dateLong} está reservado.` : `Gracias por avisarnos.`}
  </div>

  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#161405" style="background-color:#161405;">
    <tr><td align="center" style="padding:40px 16px;">

      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;width:100%;background-color:#22200f;border:1px solid rgba(205,201,145,0.22);border-radius:2px;">

        <!-- HEADER -->
        <tr><td style="padding:48px 32px 24px;text-align:center;">
          <p style="margin:0 0 16px;font-family:'Libre Caslon Text',Georgia,serif;font-size:11px;letter-spacing:0.45em;text-transform:uppercase;color:rgba(205,201,145,0.85);">${eyebrow}</p>
          <h1 style="margin:0;font-family:Georgia,'EB Garamond',serif;font-style:italic;font-weight:400;font-size:48px;line-height:1;color:#cdc991;letter-spacing:0.01em;">
            ${safeName}
          </h1>
          <div style="margin:24px auto 0;width:60px;height:1px;background:linear-gradient(to right, transparent, rgba(205,201,145,0.55), transparent);"></div>
        </td></tr>

        <!-- HEADLINE -->
        <tr><td style="padding:8px 32px 8px;text-align:center;">
          <h2 style="margin:0 0 16px;font-family:Georgia,'EB Garamond',serif;font-style:italic;font-weight:400;font-size:28px;color:#eae5ab;">${headline}</h2>
        </td></tr>

        <!-- COPY -->
        <tr><td style="padding:0 40px 32px;text-align:center;">
          <p style="margin:0;font-family:Georgia,'Libre Caslon Text',serif;font-style:italic;font-size:17px;line-height:1.7;color:#c8c7b6;">
            ${bodyCopy}
          </p>
        </td></tr>

        ${detailsCard}

        <!-- SIGN-OFF -->
        <tr><td style="padding:0 32px 40px;text-align:center;">
          <p style="margin:0 0 8px;font-family:Georgia,serif;font-style:italic;font-size:16px;color:#c8c7b6;">Con todo nuestro amor,</p>
          <p style="margin:0;font-family:Georgia,'EB Garamond',serif;font-style:italic;font-size:32px;color:#cdc991;">${escapeHtml(WEDDING.groom)} &amp; ${escapeHtml(WEDDING.bride)}</p>
        </td></tr>

        <!-- FOOTER -->
        <tr><td style="padding:24px 32px 36px;text-align:center;border-top:1px solid rgba(205,201,145,0.15);background-color:#1e1c0b;">
          <p style="margin:0 0 10px;font-family:Georgia,'EB Garamond',serif;font-style:italic;font-size:22px;color:#cdc991;">${escapeHtml(WEDDING.monogram)}</p>
          <p style="margin:0;font-family:'Libre Caslon Text',Georgia,serif;font-size:10px;letter-spacing:0.4em;text-transform:uppercase;color:rgba(200,199,182,0.7);">${WEDDING.dateLong} · ${WEDDING.city}</p>
        </td></tr>

      </table>

    </td></tr>
  </table>
</body>
</html>`;
}

function hairline() {
  return `<div style="margin:24px auto;width:120px;height:1px;background:linear-gradient(to right, transparent, rgba(205,201,145,0.45), transparent);"></div>`;
}

function icsEscape(s: string) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function buildIcs({ guestEmail, organizerEmail }: { guestEmail: string; organizerEmail: string }) {
  const dtstamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  // UID estable por invitado: si vuelven a confirmar, el cliente puede deduplicar.
  const uid = `rsvp-${Buffer.from(guestEmail).toString("base64url")}@miboda`;

  const mapsUrl = `https://www.google.com/maps?q=${encodeURIComponent(WEDDING.venue.mapsQuery)}`;
  const summary = `Boda ${WEDDING.groom} & ${WEDDING.bride}`;
  const description = [
    `Ceremonia ${WEDDING.ceremony.time} · ${WEDDING.ceremony.place}`,
    `Recepción ${WEDDING.reception.time} · ${WEDDING.reception.place}`,
    `Vestimenta: ${WEDDING.dressCode}`,
    ``,
    `Mapa: ${mapsUrl}`,
  ].join("\n");
  const location = `${WEDDING.venue.name}, ${WEDDING.venue.addressLine}, ${WEDDING.venue.province}`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//miboda//RSVP//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${WEDDING.calendar.startUtc}`,
    `DTEND:${WEDDING.calendar.endUtc}`,
    `SUMMARY:${icsEscape(summary)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    `LOCATION:${icsEscape(location)}`,
    `URL:${mapsUrl}`,
    `ORGANIZER;CN=${icsEscape(`${WEDDING.groom} & ${WEDDING.bride}`)}:mailto:${organizerEmail}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Recordatorio de la boda",
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
