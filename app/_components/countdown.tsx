"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  target: string; // ISO date string
}

function diff(targetMs: number) {
  const now = Date.now();
  const ms = Math.max(0, targetMs - now);
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const mins = Math.floor((ms % 3_600_000) / 60_000);
  const secs = Math.floor((ms % 60_000) / 1000);
  return { days, hours, mins, secs };
}

export default function Countdown({ target }: CountdownProps) {
  const targetMs = new Date(target).getTime();
  const [t, setT] = useState(() => diff(targetMs));

  useEffect(() => {
    const id = window.setInterval(() => setT(diff(targetMs)), 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  const units: Array<[number, string]> = [
    [t.days, "días"],
    [t.hours, "horas"],
    [t.mins, "minutos"],
    [t.secs, "segundos"],
  ];

  return (
    <div className="flex justify-center gap-6 md:gap-12 flex-wrap">
      {units.map(([value, label]) => (
        <div key={label} className="flex flex-col items-center">
          <span
            className="font-display gold-title tabular-nums text-5xl md:text-7xl leading-none"
            suppressHydrationWarning
          >
            {String(value).padStart(2, "0")}
          </span>
          <span className="mt-2 text-[0.7rem] tracking-[0.3em] uppercase text-gold/70">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
