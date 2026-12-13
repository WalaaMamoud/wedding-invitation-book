"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useCountdown } from "@/hooks/useCountdown";
import { EVENT } from "@/lib/event";
import Ornament from "@/components/ui/Ornament";
import ParchmentScroll from "@/components/ui/ParchmentScroll";

const COLS = [116, 200, 285, 369, 453, 538, 622]; // Su..Sa (متقاسة على صورة التقويم 735×985)
const ROWS = [343, 418, 494, 570, 646];

// مارس 2027: أول يوم اتنين. الأرقام الباهتة من فبراير وأبريل
const GRID: { n: number; faded?: boolean }[][] = [
  [{ n: 28, faded: true }, { n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }, { n: 5 }, { n: 6 }],
  [7, 8, 9, 10, 11, 12, 13].map((n) => ({ n })),
  [14, 15, 16, 17, 18, 19, 20].map((n) => ({ n })),
  [21, 22, 23, 24, 25, 26, 27].map((n) => ({ n })),
  [{ n: 28 }, { n: 29 }, { n: 30 }, { n: 31 }, { n: 1, faded: true }, { n: 2, faded: true }, { n: 3, faded: true }],
];
const EVENT_DAY = 12;

function Calendar({ active }: { active: boolean }) {
  return (
    <div className="relative aspect-[735/985] w-[64%] drop-shadow-[0_6px_14px_rgba(80,60,20,0.18)] [will-change:transform]">
      <Image
        src="/images/calendar-card.webp"
        alt=""
        fill
        sizes="(max-width: 640px) 63vw, 350px"
        className="object-contain"
      />
      <svg viewBox="0 0 735 985" className="absolute inset-0 h-full w-full" role="img" aria-label="تقويم شهر مارس 2027، ويوم الجمعة 12 عليه قلب دهبي">
        <defs>
          <linearGradient id="heartGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e9cf8e" />
            <stop offset="0.5" stopColor="#b8913f" />
            <stop offset="1" stopColor="#8a6a28" />
          </linearGradient>
        </defs>
        <text x="367" y="205" textAnchor="middle" direction="ltr" fontFamily="var(--font-vibes), cursive" fontSize="70" fill="#4d4137">
          March 2027
        </text>
        {GRID.map((row, r) =>
          row.map((d, c) => (
            <text
              key={`${r}-${c}`}
              x={COLS[c]}
              y={ROWS[r] + 12}
              textAnchor="middle"
              direction="ltr"
              fontFamily="var(--font-cormorant), Georgia, serif"
              fontWeight={500}
              fontSize="36"
              style={{ fontVariantNumeric: "lining-nums" }}
              fill={d.faded ? "#a9a29a" : "#4d4137"}
            >
              {d.n}
            </text>
          )),
        )}
        {/* القلب الدهبي على يوم 12 */}
        <motion.path
          d="M0 -14 C -8 -32 -40 -28 -40 -3 C -40 18 -14 30 0 44 C 14 30 40 18 40 -3 C 40 -28 8 -32 0 -14 Z"
          transform={`translate(${COLS[5]} ${ROWS[1] - 6})`}
          fill="none"
          stroke="url(#heartGold)"
          strokeWidth="3.6"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={active ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{ delay: active ? 0.6 : 0, duration: 1.6, ease: "easeInOut" }}
        />
        <title>{`يوم ${EVENT_DAY} مارس`}</title>
      </svg>
    </div>
  );
}

/** ميدالية دهبي زي وش الساعات القديمة: حلقتين دهب، وعلامات الدقايق حواليها، ونجمة صغيرة فوق */
function Medallion() {
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="medGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6cd8f" />
          <stop offset="0.45" stopColor="#b38f45" />
          <stop offset="1" stopColor="#7d5f26" />
        </linearGradient>
        <radialGradient id="medFace" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#f1e3c6" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill="url(#medFace)" stroke="url(#medGold)" strokeWidth="2.6" />
      <circle cx="50" cy="50" r="41.5" fill="none" stroke="#b38f45" strokeWidth="0.7" opacity="0.8" />
      {/* علامات زي الساعة: 60 نقطة، وكل خامسة أطول */}
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 5 === 0;
        return (
          <line
            key={i}
            x1="50"
            y1={big ? 6.5 : 7.2}
            x2="50"
            y2={big ? 10.5 : 9}
            stroke="#9a7533"
            strokeWidth={big ? 1 : 0.45}
            opacity={big ? 0.9 : 0.55}
            transform={`rotate(${i * 6} 50 50)`}
          />
        );
      })}
      <path d="M50 1.5 L52.6 4.5 L50 7.5 L47.4 4.5 Z" fill="url(#medGold)" />
    </svg>
  );
}

function Countdown() {
  const s = useCountdown(EVENT.startISO);

  if (s === null) return <div className="h-[6.5rem]" aria-busy="true" />;
  if (s.phase === "today") return <p className="py-4 text-center font-display text-3xl text-[#5a4026]">النهارده الفرح 🎉</p>;
  if (s.phase === "after") return <p className="py-4 text-center font-display text-2xl text-[#5a4026]">شكراً لمشاركتكم فرحتنا</p>;

  const units = [
    { v: s.days, l: "يوم" },
    { v: s.hours, l: "ساعة" },
    { v: s.minutes, l: "دقيقة" },
    { v: s.seconds, l: "ثانية" },
  ];
  return (
    <div
      className="flex w-full items-start justify-center gap-[3.5%] [contain:layout_paint] [will-change:transform]"
      role="timer"
      aria-label={`باقي ${s.days} يوم و${s.hours} ساعة و${s.minutes} دقيقة`}
    >
      {units.map(({ v, l }) => (
        <div key={l} className="flex w-[22%] max-w-[86px] flex-col items-center gap-1">
          <div className="relative aspect-square w-full rounded-full shadow-[0_3px_6px_rgba(90,64,38,0.3)]">
            <Medallion />
            <span
              dir="ltr"
              className="absolute inset-0 flex items-center justify-center font-serif text-[clamp(1.35rem,6.4vw,2rem)] font-semibold leading-none text-[#4a3420] [font-variant-numeric:lining-nums_tabular-nums]"
            >
              {String(v).padStart(2, "0")}
            </span>
          </div>
          <span className="text-base font-medium text-[#6b4f2e]">{l}</span>
        </div>
      ))}
    </div>
  );
}

export default function DatePage({ active }: { active: boolean }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-[2%] bg-sand px-1 py-[3%]"
    >
      {/* الورقة الملفوفة، وعليها العداد والتقويم */}
      <ParchmentScroll className="w-full">
        <h2 className="font-display text-[clamp(1.7rem,7.5vw,2.3rem)] leading-tight text-[#5a4026]">باقي على فرحنا</h2>
        <div className="mt-[3%] flex w-full justify-center">
          <Countdown />
        </div>
        <Ornament className="my-[3%]" />
        <Calendar active={active} />
      </ParchmentScroll>
      <a
        href="/invite.ics"
        download="ahmed-sara-wedding.ics"
        data-no-flip
        className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-olive-dark px-6 text-base font-medium text-cream shadow-md transition active:scale-95"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" />
        </svg>
        أضف للتقويم
      </a>
    </div>
  );
}
