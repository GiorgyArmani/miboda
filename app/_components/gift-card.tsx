"use client";

import { useState, type CSSProperties } from "react";

function GiftIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-14 h-14 mx-auto text-gold"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden
    >
      <rect x="10" y="24" width="44" height="32" rx="1.5" />
      <path d="M6 18 H58 V26 H6 Z" />
      <path d="M32 18 V56" />
      <path d="M32 18 C26 10 18 10 18 14 C18 18 26 18 32 18 Z" opacity="0.85" />
      <path d="M32 18 C38 10 46 10 46 14 C46 18 38 18 32 18 Z" opacity="0.85" />
    </svg>
  );
}

function Laurel() {
  return (
    <div className="flex items-center justify-center gap-4">
      <svg width="80" height="14" viewBox="0 0 80 14" fill="none" aria-hidden>
        <path d="M2 7 H72" stroke="rgba(205,201,145,0.5)" strokeWidth="1" strokeLinecap="round" />
        <circle cx="76" cy="7" r="2.5" fill="rgba(205,201,145,0.55)" />
      </svg>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <path
          d="M11 2 C13 6 16 8 20 9 C16 10 13 12 11 20 C9 12 6 10 2 9 C6 8 9 6 11 2 Z"
          fill="none"
          stroke="rgba(205,201,145,0.7)"
          strokeWidth="0.8"
        />
      </svg>
      <svg width="80" height="14" viewBox="0 0 80 14" fill="none" aria-hidden>
        <circle cx="4" cy="7" r="2.5" fill="rgba(205,201,145,0.55)" />
        <path d="M8 7 H78" stroke="rgba(205,201,145,0.5)" strokeWidth="1" strokeLinecap="round" />
      </svg>
    </div>
  );
}

const faceBase: CSSProperties = {
  position: "absolute",
  inset: 0,
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
  background: "linear-gradient(180deg, #3a4202 0%, #2c3300 100%)",
  border: "1px solid rgba(205, 201, 145, 0.32)",
  borderRadius: "2px",
  boxShadow:
    "inset 2px 2px 6px rgba(0,0,0,0.55), inset -1px -1px 2px rgba(255,255,255,0.04), 0 1px 0 rgba(205,201,145,0.08)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  textAlign: "center",
  padding: "2.5rem",
  gap: "1.25rem",
  overflow: "hidden",
};

export default function GiftCard({
  groom,
  bride,
}: {
  groom: string;
  bride: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((v) => !v);

  return (
    <div style={{ perspective: "1800px" }}>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? "Ocultar datos de pago" : "Ver datos de pago"}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        style={{
          position: "relative",
          width: "100%",
          height: "720px",
          cursor: "pointer",
          transformStyle: "preserve-3d",
          WebkitTransformStyle: "preserve-3d",
          transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* FRONT */}
        <div style={faceBase}>
          <GiftIcon />
          <h2 className="font-display gold-title italic text-4xl md:text-6xl">
            Luna de miel
          </h2>
          <Laurel />
          <p className="font-body italic text-base md:text-lg leading-relaxed text-on-surface-variant max-w-xl">
            Estamos increíblemente agradecidos por tu amor y apoyo. En lugar de
            regalos tradicionales, te invitamos a contribuir a nuestro fondo de
            luna de miel para crear recuerdos inolvidables juntos.
          </p>
          <p className="font-display italic text-2xl gold-title">
            {groom} &amp; {bride}
          </p>
          <p className="text-[0.65rem] tracking-[0.4em] uppercase text-gold/70 flex items-center gap-2 pt-2">
            <span className="inline-block w-6 h-px bg-gold/50" />
            Toca para ver los datos
            <span className="inline-block w-6 h-px bg-gold/50" />
          </p>
        </div>

        {/* BACK */}
        <div
          style={{
            ...faceBase,
            transform: "rotateY(180deg)",
            WebkitTransform: "rotateY(180deg)",
          }}
        >
          <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
            Datos de pago
          </p>
          <h3 className="font-display gold-title italic text-3xl md:text-4xl">
            ¡Gracias por tu regalo!
          </h3>
          <Laurel />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl pt-2">
            <div className="rounded-sm border border-gold/20 bg-surface-low/40 p-5 flex flex-col items-center justify-center gap-2">
              <p className="text-[0.65rem] tracking-[0.4em] uppercase text-gold/80">
                Mercado Pago
              </p>
              <p className="font-body text-on-surface-variant/70 text-[0.6rem] tracking-[0.3em] uppercase">
                Alias
              </p>
              <p className="font-display italic text-2xl md:text-3xl gold-title break-all">
                giorgyarmani
              </p>
              <p className="font-body text-on-surface-variant/70 text-xs italic">
                Copia el alias en tu app.
              </p>
            </div>

            <div className="rounded-sm border border-gold/20 bg-surface-low/40 p-5 flex flex-col items-center justify-center gap-2">
              <p className="text-[0.65rem] tracking-[0.4em] uppercase text-gold/80">
                Binance Pay
              </p>
              <div className="bg-white p-2 rounded-sm">
                <img
                  src="/binance-qr.png"
                  alt="Código QR de Binance Pay"
                  className="w-28 h-28 object-contain"
                />
              </div>
              <p className="font-display italic text-sm text-gold">User-ab839</p>
            </div>
          </div>

          <p className="text-[0.65rem] tracking-[0.4em] uppercase text-gold/70 flex items-center gap-2 pt-2">
            <span className="inline-block w-6 h-px bg-gold/50" />
            Toca para volver
            <span className="inline-block w-6 h-px bg-gold/50" />
          </p>
        </div>
      </div>
    </div>
  );
}
