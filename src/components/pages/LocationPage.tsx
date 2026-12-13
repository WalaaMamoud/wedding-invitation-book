"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import Flourish from "@/components/ui/Flourish";
import { EVENT } from "@/lib/event";

const q = encodeURIComponent(EVENT.venue.mapQuery);
const EMBED = `https://maps.google.com/maps?q=${q}&z=14&hl=ar&output=embed`;
const OPEN = `https://www.google.com/maps/search/?api=1&query=${q}`;

// بتلات ورد بتنزل بالراحة (أماكن ومدد ثابتة علشان السيرفر والمتصفح يطلعوا نفس الشكل)
const PETALS = [
  { left: "8%", delay: 0, duration: 11, size: 16, rotate: 200 },
  { left: "86%", delay: 2.5, duration: 13, size: 13, rotate: -160 },
  { left: "30%", delay: 5, duration: 12, size: 11, rotate: 240 },
  { left: "70%", delay: 7.5, duration: 14, size: 15, rotate: -220 },
  { left: "50%", delay: 9.5, duration: 12.5, size: 12, rotate: 180 },
];

function Petal({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 20 14" width={size} height={size * 0.7} aria-hidden>
      <path d="M1 7 C 4 0, 15 -1, 19 6 C 15 13, 5 14, 1 7 Z" fill="#f3e2cf" stroke="#d9bf9c" strokeWidth="0.6" />
      <path d="M2.5 7 C 8 5.5, 13 5.8, 17.5 6.3" stroke="#e0c7a6" strokeWidth="0.5" fill="none" />
    </svg>
  );
}

export default function LocationPage({ near, active }: { near: boolean; active: boolean }) {
  // الخريطة تتحمّل بس لما الضيف يقرّب من الصفحة
  const [loadMap, setLoadMap] = useState(false);
  useEffect(() => {
    if (near) setLoadMap(true);
  }, [near]);

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-linen"
    >
      {/* البتلات */}
      {PETALS.map((p, i) => (
        <motion.div
          key={i}
          className="pointer-events-none absolute z-10"
          style={{ left: p.left, top: "-4%" }}
          initial={{ opacity: 0 }}
          animate={active ? { top: ["-4%", "104%"], x: [0, 18, -14, 10, 0], rotate: [0, p.rotate], opacity: [0, 0.95, 0.95, 0] } : undefined}
          transition={{ delay: p.delay, duration: p.duration, repeat: Infinity, ease: "linear" }}
        >
          <Petal size={p.size} />
        </motion.div>
      ))}

      <div className="relative flex h-full flex-col items-center px-[6%] pb-[5%] pt-[6%] text-center text-[#5a4026]">
        <h2 dir="ltr" className="font-script text-[clamp(2.6rem,12vw,3.6rem)] leading-none text-[#6b4f2e]">
          Location
        </h2>
        <Flourish className="mt-1 text-[clamp(14px,4vw,20px)]" />

        <div className="mt-[3%] flex flex-col items-center gap-1 font-quran">
          <p className="text-[clamp(1.2rem,5.4vw,1.5rem)] font-bold leading-snug">{EVENT.venue.name}</p>
          <p className="text-base leading-snug text-[#6b4f2e]">
            {EVENT.dateArabic} · الساعة 7:30 مساءً
          </p>
          <p className="max-w-[88%] text-base leading-snug text-[#6b4f2e] [text-wrap:balance]">
            العنوان: {EVENT.venue.address}
          </p>
        </div>

        {/* رسمة القاعة: الخلفية البيضا بتذوب في لون الصفحة */}
        <div className="relative mt-[2%] aspect-[1200/675] w-[96%] shrink-0">
          <Image
            src="/images/venue-building.webp"
            alt={`رسمة ${EVENT.venue.name}: قصر كلاسيكي لونه كريمي ببرج ساعة، وسلم في النص، وحواليه شجر وأصص ورد أبيض`}
            fill
            sizes="(max-width: 640px) 90vw, 520px"
            className="object-contain mix-blend-multiply"
          />
        </div>

        {/* الخريطة في إطار دهبي */}
        <div className="relative mt-[3%] w-[88%] flex-1">
          <svg viewBox="0 0 60 14" className="absolute -top-[9px] left-1/2 z-10 h-[18px] w-[76px] -translate-x-1/2" aria-hidden>
            <path d="M2 7 C 12 7, 18 2, 30 2 C 42 2, 48 7, 58 7 C 48 7, 42 12, 30 12 C 18 12, 12 7, 2 7 Z" fill="#f8efe0" stroke="#b38f45" strokeWidth="1" />
            <path d="M30 4 L33 7 L30 10 L27 7 Z" fill="#b38f45" />
          </svg>
          <div className="absolute inset-0 overflow-hidden rounded-md border-2 border-[#c9a865] bg-[#efe3cf] p-1 shadow-[0_6px_14px_rgba(90,64,38,0.25)]">
            <div className="relative h-full w-full overflow-hidden rounded-sm border border-[#c9a865]/60">
              {loadMap ? (
                <iframe
                  src={EMBED}
                  title={`خريطة توضح مكان ${EVENT.venue.name}`}
                  className="absolute inset-0 h-full w-full [filter:sepia(0.25)]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="absolute inset-0 animate-pulse bg-[#e8dac2]" aria-label="الخريطة بتحمّل" />
              )}
            </div>
          </div>
        </div>

        <a
          href={OPEN}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-[3%] inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#5a4026] px-6 text-base font-medium text-[#fbf4e8] shadow-md transition active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          افتح في الخرائط
        </a>
      </div>
    </div>
  );
}
