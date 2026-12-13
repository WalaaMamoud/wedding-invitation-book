"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { EVENT } from "@/lib/event";

const q = encodeURIComponent(EVENT.venue.mapQuery);
const EMBED = `https://maps.google.com/maps?q=${q}&z=14&hl=ar&output=embed`;
const OPEN = `https://www.google.com/maps/search/?api=1&query=${q}`;

export default function VenuePage({ near }: { near: boolean }) {
  // الخريطة تتحمّل بس لما الضيف يقرّب من الصفحة
  const [loadMap, setLoadMap] = useState(false);
  useEffect(() => {
    if (near) setLoadMap(true);
  }, [near]);

  return (
    <div className="absolute inset-0 bg-cream">
      <Image
        src="/images/venue.webp"
        alt="ورق كريمي عليه ورد أبيض بأوراق خضرا في الركنين، وإطار دهبي مقوّس من فوق"
        fill
        sizes="(max-width: 640px) 100vw, 560px"
        className="object-cover"
      />
      <div className="absolute inset-x-[11%] top-[14%] bottom-[21%] flex flex-col items-center gap-2.5 text-center">
        <h2 className="font-display text-[clamp(1.9rem,8.5vw,2.5rem)] leading-tight text-olive-dark">مكان الفرح</h2>
        <div>
          <p className="text-lg font-bold text-ink">{EVENT.venue.name}</p>
          <p className="text-base leading-snug text-ink/80">{EVENT.venue.address}</p>
        </div>

        <div className="relative w-full flex-1 overflow-hidden rounded-xl border border-gold/50 bg-paper shadow-inner" data-no-flip>
          {loadMap ? (
            <iframe
              src={EMBED}
              title={`خريطة توضح مكان ${EVENT.venue.name}`}
              className="absolute inset-0 h-full w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
            <div className="absolute inset-0 animate-pulse bg-beige/60" aria-label="الخريطة بتحمّل" />
          )}
        </div>

        <a
          href={OPEN}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-olive-dark px-6 text-base font-medium text-cream shadow-md transition active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          افتح في الخرائط
        </a>

        <div className="w-full">
          <p className="mb-1 text-base text-olive-soft">برنامج اليوم (مساءً)</p>
          <ol className="flex w-full justify-between border-t border-dashed border-gold/50 pt-1.5">
            {EVENT.program.map((p) => (
              <li key={p.time} className="flex flex-1 flex-col items-center">
                <span className="font-serif text-lg font-semibold text-ink [font-variant-numeric:lining-nums]" dir="ltr">{p.time}</span>
                <span className="text-base text-ink/85">{p.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
