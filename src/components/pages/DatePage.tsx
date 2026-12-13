"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useCountdown } from "@/hooks/useCountdown";
import { EVENT } from "@/lib/event";
import Ornament from "@/components/ui/Ornament";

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
    <div className="relative aspect-[735/985] w-[63%] drop-shadow-[0_6px_14px_rgba(80,60,20,0.18)]">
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

function Countdown() {
  const s = useCountdown(EVENT.startISO);
  const box = "flex min-w-[3.6rem] flex-1 flex-col items-center rounded-xl border border-gold/30 bg-white/70 px-1 py-2";

  return (
    <div className="relative w-[88%] rounded-2xl border border-gold/50 bg-[#fbf8f2] p-3 shadow-[0_6px_18px_rgba(80,60,20,0.14)]">
      <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-gold/25" />
      {s === null ? (
        <div className="h-[4.6rem]" aria-busy="true" />
      ) : s.phase === "today" ? (
        <p className="py-4 text-center font-display text-3xl text-olive-dark">النهارده الفرح 🎉</p>
      ) : s.phase === "after" ? (
        <p className="py-4 text-center font-display text-2xl text-olive-dark">شكراً لمشاركتكم فرحتنا</p>
      ) : (
        <div className="flex gap-1.5" role="timer" aria-label={`باقي ${s.days} يوم و${s.hours} ساعة و${s.minutes} دقيقة`}>
          {[
            { v: s.days, l: "يوم" },
            { v: s.hours, l: "ساعة" },
            { v: s.minutes, l: "دقيقة" },
            { v: s.seconds, l: "ثانية" },
          ].map(({ v, l }) => (
            <div key={l} className={box}>
              <span className="font-serif text-[1.9rem] leading-none font-semibold text-ink [font-variant-numeric:lining-nums_tabular-nums]" dir="ltr">
                {String(v).padStart(2, "0")}
              </span>
              <span className="mt-1 text-sm text-olive-soft">{l}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DatePage({ active }: { active: boolean }) {
  return (
    <div className="paper-bg absolute inset-0 flex flex-col items-center justify-center gap-[2.2%] px-4 pb-[3%]">
      <h2 className="font-display text-[clamp(1.8rem,8vw,2.4rem)] text-olive-dark">باقي على فرحنا</h2>
      <Countdown />
      <Ornament className="my-1" />
      <Calendar active={active} />
      <a
        href="/invite.ics"
        download="ahmed-sara-wedding.ics"
        data-no-flip
        className="mt-1 inline-flex h-12 items-center gap-2 rounded-full bg-olive-dark px-6 text-base font-medium text-cream shadow-md transition active:scale-95"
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
