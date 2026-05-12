"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export default function RsvpForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      attendance: String(fd.get("attendance") ?? ""),
      dietary: String(fd.get("dietary") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
    };

    if (!payload.name || !payload.email || !payload.attendance) {
      setStatus("error");
      setErrorMsg("Por favor completa nombre, email y asistencia.");
      return;
    }

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(data.error || "No se pudo enviar tu confirmación.");
      }
      setStatus("sent");
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Error inesperado.");
    }
  }

  if (status === "sent") {
    return (
      <div className="text-center py-12 space-y-6">
        <svg
          viewBox="0 0 64 64"
          className="mx-auto w-16 h-16 text-gold"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
        >
          <circle cx="32" cy="32" r="30" />
          <path d="M20 32 l8 8 l16 -16" strokeWidth="2" />
        </svg>
        <h3 className="font-display italic text-3xl gold-title">
          ¡Gracias por confirmar!
        </h3>
        <p className="font-body text-on-surface-variant max-w-md mx-auto">
          Hemos recibido tu respuesta. Te enviaremos los últimos detalles antes
          de la boda.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="text-xs tracking-[0.25em] uppercase text-gold/70 hover:text-gold transition-colors underline underline-offset-4"
        >
          Enviar otra confirmación
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="grid md:grid-cols-2 gap-8">
        <Field label="Nombre completo" name="name" type="text" required />
        <Field
          label="Correo electrónico"
          name="email"
          type="email"
          required
          placeholder="tu@correo.com"
        />
      </div>

      <fieldset className="space-y-4">
        <legend className="text-[0.7rem] tracking-[0.3em] uppercase text-gold/80 mb-3">
          Asistencia
        </legend>
        <div className="flex flex-col md:flex-row gap-4 md:gap-8">
          <Radio name="attendance" value="yes" label="Sí, allí estaré" />
          <Radio name="attendance" value="no" label="Lamentablemente no puedo" />
        </div>
      </fieldset>

      <Field
        label="Alergias / requisitos dietéticos"
        name="dietary"
        type="text"
        placeholder="Opcional"
      />

      <p className="text-xs text-on-surface-variant/60 italic">
        Esta invitación es personal e intransferible, sin acompañante.
      </p>

      <div className="space-y-2">
        <label className="text-[0.7rem] tracking-[0.3em] uppercase text-gold/80 block">
          Mensaje para los novios
        </label>
        <textarea
          name="message"
          rows={3}
          placeholder="Opcional — déjanos unas palabras."
          className="w-full bg-transparent border-0 border-b border-gold/30 focus:border-gold focus:ring-0 text-on-surface py-3 px-0 font-body italic transition-colors resize-none placeholder:text-on-surface-variant/40"
        />
      </div>

      {status === "error" && (
        <p className="text-sm text-burgundy-warm bg-burgundy/20 border border-burgundy-warm/40 px-4 py-3 rounded-sm">
          {errorMsg}
        </p>
      )}

      <div className="text-center pt-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="burgundy-button px-12 py-4 rounded-sm font-display italic text-lg tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {status === "sending" ? "Enviando…" : "Confirmar mi asistencia"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type,
  required = false,
  placeholder,
}: {
  label: string;
  name: string;
  type: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[0.7rem] tracking-[0.3em] uppercase text-gold/80 block">
        {label}
        {required ? <span className="text-burgundy-warm ml-1">*</span> : null}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full bg-transparent border-0 border-b border-gold/30 focus:border-gold focus:ring-0 text-on-surface py-3 px-0 font-body transition-colors placeholder:text-on-surface-variant/40"
      />
    </div>
  );
}

function Radio({
  name,
  value,
  label,
}: {
  name: string;
  value: string;
  label: string;
}) {
  return (
    <label className="flex items-center gap-3 cursor-pointer group">
      <span className="relative w-6 h-6 rounded-full border border-gold/60 transition-colors group-hover:border-gold flex items-center justify-center">
        <input
          type="radio"
          name={name}
          value={value}
          className="peer sr-only"
        />
        <span className="w-2.5 h-2.5 rounded-full bg-gold scale-0 peer-checked:scale-100 transition-transform" />
      </span>
      <span className="font-body group-hover:text-gold transition-colors">
        {label}
      </span>
    </label>
  );
}
