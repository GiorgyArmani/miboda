import fs from "node:fs";
import path from "node:path";
import Nav from "./_components/nav";
import Countdown from "./_components/countdown";
import ScrollFade from "./_components/scroll-fade";
import CircularGallery from "./_components/circular-gallery";
import RsvpForm from "./_components/rsvp-form";
import GiftCard from "./_components/gift-card";

const WEDDING = {
  groom: "Jorge",
  bride: "Maria",
  monogramLeft: "J",
  monogramRight: "M",
  dateISO: "2027-07-07T18:00:00-03:00",
  dateLong: "7 de julio de 2027",
  city: "Buenos Aires, Argentina",
  rsvpBy: "1 de mayo de 2027",
  ceremony: {
    time: "18:00 hrs",
    place: "Salón Principal",
  },
  reception: {
    time: "Hasta las 02:00 hrs",
    place: "Salones de Gala",
  },
  venue: {
    name: "Salón Del Carmen",
    addressLine: "Raquel Español 325, B1875 Wilde",
    province: "Provincia de Buenos Aires",
    mapsQuery: "Raquel Español 325, B1875 Wilde, Buenos Aires",
  },
  dressCode: "Formal de Etiqueta",
};

function loadGalleryItems() {
  const dir = path.join(process.cwd(), "public");
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^photo_.+\.(jpe?g|png|webp)$/i.test(f))
    .sort();

  return files.map((file) => ({
    image: `/${file}`,
    text: "",
  }));
}

export default function Home() {
  const galleryItems = loadGalleryItems();

  return (
    <>
      <Nav />
      <span id="top" />

      <main className="relative">
        {/* HERO */}
        <section className="relative min-h-[100svh] flex flex-col items-center justify-center px-6 pt-32 pb-24 overflow-hidden">
          {/* Background video — full-bleed, looped, muted */}
          <video
            aria-hidden
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/window.svg"
            className="absolute inset-0 w-full h-full object-cover z-0"
          >
            <source src="/heroboda.mp4" type="video/mp4" />
          </video>

          {/* Cinematic overlay — darkens video so type stays legible and blends with site palette */}
          <div
            aria-hidden
            className="absolute inset-0 z-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 100% 80% at 50% 50%, rgba(22,20,5,0.35), rgba(22,20,5,0.7) 70%, rgba(22,20,5,0.92) 100%)",
            }}
          />

          {/* Subtle gold flourish over the video */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.04] select-none z-0"
          >
            <span className="font-display italic text-[40vw] leading-none text-gold flicker">
              &amp;
            </span>
          </div>

          <div className="relative z-10 text-center space-y-8 max-w-4xl">
            <p className="text-[0.7rem] tracking-[0.45em] uppercase text-gold/80">
              Tenemos el honor de invitarte a nuestra boda
            </p>

            <h1 className="font-display italic gold-title leading-[0.95] monogram-in"
              style={{ fontSize: "clamp(3.5rem, 12vw, 9rem)" }}>
              {WEDDING.groom}
              <span className="not-italic text-on-surface-variant px-3 align-middle text-[0.7em]">
                &amp;
              </span>
              {WEDDING.bride}
            </h1>

            <Laurel />

            <p className="font-display italic text-2xl md:text-4xl text-on-surface">
              {WEDDING.dateLong}
            </p>
            <p className="font-body text-on-surface-variant tracking-wide">
              {WEDDING.city}
            </p>

            <div className="pt-8">
              <a
                href="#rsvp"
                className="burgundy-button inline-block px-10 py-4 rounded-sm font-display italic text-lg"
              >
                Confirmar asistencia
              </a>
            </div>
          </div>

          {/* Scroll cue */}
          <a
            href="#cuenta-regresiva"
            aria-label="Ir a la cuenta regresiva"
            className="group absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gold/60 hover:text-gold transition-colors"
          >
            <span className="text-[0.65rem] tracking-[0.4em] uppercase">
              desliza
            </span>
            <span className="h-12 w-px bg-gradient-to-b from-gold/60 to-transparent group-hover:from-gold transition-colors" />
          </a>
        </section>

        {/* COUNTDOWN */}
        <section id="cuenta-regresiva" className="px-6 py-20 scroll-mt-24">
          <ScrollFade className="max-w-4xl mx-auto text-center space-y-8 invitation-card rounded-sm p-10 md:p-16">
            <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
              Cuenta regresiva
            </p>
            <Countdown target={WEDDING.dateISO} />
          </ScrollFade>
        </section>

        {/* STORY */}
        <section id="historia" className="px-6 py-24">
          <ScrollFade className="max-w-3xl mx-auto text-center space-y-8">
            <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
              Nuestra historia
            </p>
            <h2 className="font-display gold-title italic text-4xl md:text-6xl">
              La vida que siempre soñamos
            </h2>
            <Laurel />

            <div className="space-y-6 font-body text-lg md:text-xl leading-relaxed text-on-surface-variant italic">
              <p>
                Todo empezó en 2021, con un pedido de sushi en mi
                emprendimiento. Resulta que el amor sí llega por el estómago.
              </p>
              <p>
                Nuestra primera cita fue en un parque de diversiones, y desde
                ese día han pasado cinco años en los que cada amanecer nos ha
                encontrado un poco más enamorados, viviendo día a día la vida
                que siempre soñamos.
              </p>
              <p className="not-italic font-display text-base tracking-[0.3em] uppercase text-gold/70 pt-4">
                Cinco años, una promesa para siempre
              </p>
            </div>

            <p className="font-display italic text-2xl gold-title pt-4">
              {WEDDING.groom} &amp; {WEDDING.bride}
            </p>
          </ScrollFade>
        </section>

        {/* GALLERY */}
        <section id="galeria" className="py-20">
          <ScrollFade className="text-center max-w-3xl mx-auto px-6 mb-12 space-y-4">
            <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
              Galería
            </p>
            <h2 className="font-display gold-title italic text-4xl md:text-6xl">
              Nuestros momentos
            </h2>
            <Laurel />
            <p className="font-body text-on-surface-variant italic">
              Desliza o arrastra para recorrer nuestros años juntos.
            </p>
          </ScrollFade>

          <div className="w-full h-[70svh] min-h-[480px] max-h-[800px]">
            <CircularGallery
              items={galleryItems}
              randomCount={30}
              bend={3}
              borderRadius={0}
              textColor="#cdc991"
              scrollEase={0.02}
              scrollSpeed={2}
              polaroid
            />
          </div>
        </section>

        {/* VENUE & DETAILS */}
        <section id="detalles" className="px-6 py-24">
          <ScrollFade className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-stretch">
            {/* Invitation card */}
            <div className="invitation-card rounded-sm p-10 md:p-14 debossed space-y-8">
              <div className="text-center space-y-3">
                <ArchIcon />
                <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
                  El lugar
                </p>
                <h3 className="font-display italic text-3xl md:text-4xl gold-title">
                  {WEDDING.venue.name}
                </h3>
                <p className="font-body text-on-surface-variant italic">
                  {WEDDING.venue.addressLine}
                </p>
                <p className="font-body text-on-surface-variant/70 text-sm">
                  {WEDDING.venue.province}
                </p>
              </div>

              <div className="hairline h-px w-full" />

              <DetailRow
                label="Ceremonia"
                time={WEDDING.ceremony.time}
                place={WEDDING.ceremony.place}
              />
              <DetailRow
                label="Recepción"
                time={WEDDING.reception.time}
                place={WEDDING.reception.place}
              />

              <div className="hairline h-px w-full" />

              <div className="text-center space-y-1">
                <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
                  Código de vestimenta
                </p>
                <p className="font-display italic text-2xl">
                  {WEDDING.dressCode}
                </p>
              </div>
            </div>

            {/* Map + decorative venue panel */}
            <div className="flex flex-col gap-6">
              <div className="invitation-card rounded-sm p-10 flex-1 flex flex-col items-center justify-center text-center space-y-6 min-h-[300px]">
                <VenueIllustration />
                <p className="font-display italic text-2xl text-on-surface">
                  Te esperamos en una noche inolvidable
                </p>
                <p className="font-body text-on-surface-variant text-sm max-w-xs">
                  Llegada sugerida 30 minutos antes de la ceremonia. Estacionamiento
                  disponible en el predio.
                </p>
              </div>
              <div className="rounded-sm overflow-hidden border border-gold/20 h-56 bg-surface-mid">
                <iframe
                  title="Mapa del lugar"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(
                    WEDDING.venue.mapsQuery,
                  )}&output=embed`}
                  className="w-full h-full"
                  style={{
                    filter: "grayscale(1) contrast(1.1) brightness(0.7) invert(0.92) hue-rotate(180deg)",
                  }}
                  loading="lazy"
                />
              </div>
            </div>
          </ScrollFade>
        </section>

        {/* RSVP */}
        <section id="rsvp" className="px-6 py-24">
          <div className="max-w-3xl mx-auto">
            <div className="invitation-card rounded-sm p-10 md:p-16 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 opacity-[0.05] pointer-events-none">
                <EnvelopeIcon className="w-72 h-72 text-gold" />
              </div>
              <div className="relative space-y-4 text-center mb-12">
                <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
                  R.S.V.P.
                </p>
                <h2 className="font-display gold-title italic text-4xl md:text-6xl">
                  ¿Nos acompañas?
                </h2>
                <Laurel />
                <p className="font-body italic text-on-surface-variant">
                  Por favor, confirma tu asistencia antes del {WEDDING.rsvpBy}.
                </p>
              </div>
              <RsvpForm />
            </div>
          </div>
        </section>

        {/* REGALOS */}
        <section id="regalos" className="px-6 py-24 scroll-mt-24">
          <div className="max-w-4xl mx-auto">
            <GiftCard groom={WEDDING.groom} bride={WEDDING.bride} />
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-gold/15 bg-surface-low/60 px-6 py-16 text-center space-y-6">
        <div className="font-display italic text-4xl gold-title">
          {WEDDING.monogramLeft}{" "}
          <span className="text-on-surface-variant not-italic">&amp;</span>{" "}
          {WEDDING.monogramRight}
        </div>
        <div className="hairline h-px w-32 mx-auto" />
        <p className="text-[0.7rem] tracking-[0.4em] uppercase text-on-surface-variant/80">
          {WEDDING.dateLong} · {WEDDING.city}
        </p>
        <p className="text-xs text-on-surface-variant/50 font-body italic">
          Con todo nuestro amor, gracias por ser parte de nuestra historia.
        </p>
      </footer>
    </>
  );
}

/* ============ Decorative pieces ============ */

function Laurel() {
  return (
    <div className="flex items-center justify-center gap-4">
      <svg width="80" height="14" viewBox="0 0 80 14" fill="none" aria-hidden>
        <path
          d="M2 7 H72"
          stroke="rgba(205,201,145,0.5)"
          strokeWidth="1"
          strokeLinecap="round"
        />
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
        <path
          d="M8 7 H78"
          stroke="rgba(205,201,145,0.5)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function DetailRow({
  label,
  time,
  place,
}: {
  label: string;
  time: string;
  place: string;
}) {
  return (
    <div className="text-center space-y-2">
      <p className="text-[0.7rem] tracking-[0.4em] uppercase text-gold/80">
        {label}
      </p>
      <p className="font-display italic text-2xl">{time}</p>
      <p className="font-body text-on-surface-variant">{place}</p>
    </div>
  );
}

function ArchIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-12 h-12 mx-auto text-gold"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      aria-hidden
    >
      <path d="M8 56 V32 a24 24 0 0 1 48 0 V56" />
      <path d="M16 56 V36 a16 16 0 0 1 32 0 V56" opacity="0.6" />
      <path d="M32 8 V14 M28 11 H36" opacity="0.7" />
    </svg>
  );
}

function VenueIllustration() {
  return (
    <svg
      viewBox="0 0 160 100"
      className="w-40 h-24 text-gold"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
      aria-hidden
    >
      <path d="M5 95 H155" />
      <path d="M20 95 V50 a20 20 0 0 1 40 0 V95" />
      <path d="M100 95 V50 a20 20 0 0 1 40 0 V95" />
      <path d="M60 95 V60 H100 V95" />
      <path d="M70 95 V70 H90 V95" opacity="0.6" />
      <path d="M40 38 V32" />
      <path d="M120 38 V32" />
      <circle cx="40" cy="28" r="2" fill="currentColor" opacity="0.7" />
      <circle cx="120" cy="28" r="2" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

function EnvelopeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden
    >
      <rect x="10" y="25" width="80" height="55" rx="2" />
      <path d="M10 30 L50 60 L90 30" />
      <path d="M45 55 H55 M40 62 H60" opacity="0.5" />
    </svg>
  );
}
