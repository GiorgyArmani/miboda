"use client";

import { useEffect, useState } from "react";

const links = [
  { href: "#historia", label: "Nuestra Historia" },
  { href: "#galeria", label: "Galería" },
  { href: "#detalles", label: "Detalles" },
  { href: "#rsvp", label: "RSVP" },
  { href: "#regalos", label: "Regalos" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-surface/85 backdrop-blur-md border-b border-gold/15"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav className="flex justify-between items-center px-6 py-4 max-w-6xl mx-auto">
        <a
          href="#top"
          className={`font-display italic text-gold transition-all duration-500 ${
            scrolled ? "text-2xl opacity-100" : "text-2xl opacity-0 -translate-y-2"
          }`}
        >
          J <span className="text-on-surface-variant">&</span> M
        </a>
        <div className="hidden md:flex gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-on-surface-variant text-sm tracking-wide font-body hover:text-gold transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>
        <a
          href="#rsvp"
          className="burgundy-button px-5 py-2 rounded-sm text-xs tracking-[0.2em] uppercase font-body"
        >
          Confirmar
        </a>
      </nav>
    </header>
  );
}
