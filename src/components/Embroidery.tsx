"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

/**
 * كتابة مطرّزة بالخيط بـ SVG:
 * - حشو "ساتان" (غرز مايلة متوازية) بـ pattern
 * - حدود بغرز متقطعة (stroke-dasharray)
 * - ملمس خيط بـ feTurbulence + feDisplacementMap
 * - ظل خفيف يبيّن إن الخيط بارز عن القماش
 * - ظهور غرزة غرزة من اليمين للشمال، وإبرة ماشية مع الخيط
 */

type Thread = { base: string; light: string; dark: string };

export const THREADS = {
  olive: { base: "#566a2c", light: "#7f9447", dark: "#34401a" },
  gold: { base: "#b08a3e", light: "#dcc07c", dark: "#7a5c22" },
} satisfies Record<string, Thread>;

export type StitchLine = {
  text: string;
  y: number;
  size: number;
  font: "display" | "serif" | "script";
  thread: Thread;
  dir?: "rtl" | "ltr";
  letterSpacing?: number;
  /** ثواني */
  delay: number;
  duration: number;
};

const FONT = {
  display: "var(--font-ruqaa), 'Amiri', serif",
  serif: "var(--font-cormorant), Georgia, serif",
  script: "var(--font-vibes), cursive",
};

export default function Embroidery({
  lines,
  width,
  height,
  play,
  ornaments = [],
  title,
}: {
  lines: StitchLine[];
  width: number;
  height: number;
  play: boolean;
  ornaments?: { d: string; delay: number; duration: number; thread: Thread }[];
  title: string;
}) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const cx = width / 2;
  // الحالة الابتدائية "مش متطرّز" (إلا لو Reduce Motion)، والتطريز يبدأ لما play تبقى true
  const hiddenAtStart = !reduce;
  const animate = play && !reduce;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full overflow-visible" role="img" aria-label={title}>
      <defs>
        {/* ملمس الخيط: تشويش خفيف للحواف + ظل بارز */}
        <filter id={`thread-${uid}`} x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="fuzzy" />
          <feDropShadow in="fuzzy" dx="0.8" dy="1.4" stdDeviation="0.9" floodColor="#2a1f0a" floodOpacity="0.45" />
        </filter>
        {/* لمعة خفيفة على الخيط */}
        <filter id={`sheen-${uid}`}>
          <feTurbulence type="turbulence" baseFrequency="0.08 0.9" numOctaves="1" seed="3" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.95  0 0 0 0.25 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        {Object.entries(THREADS).map(([name, t]) => (
          <pattern key={name} id={`satin-${name}-${uid}`} width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
            <rect width="3.2" height="3.2" fill={t.base} />
            <rect width="1.3" height="3.2" fill={t.light} opacity="0.75" />
            <rect x="2.6" width="0.6" height="3.2" fill={t.dark} opacity="0.55" />
          </pattern>
        ))}
        {lines.map((l, i) => (
          <clipPath key={i} id={`reveal-${uid}-${i}`}>
            <motion.rect
              y={l.y - l.size * 1.1}
              height={l.size * 1.6}
              // attrX = خاصية x بتاعة الـ SVG (مش transform) علشان Safari
              initial={hiddenAtStart ? { attrX: width, width: 0 } : { attrX: 0, width }}
              animate={play || reduce ? { attrX: 0, width } : undefined}
              transition={{ delay: l.delay, duration: animate ? l.duration : 0, ease: [0.45, 0.05, 0.4, 1] }}
            />
          </clipPath>
        ))}
      </defs>

      {ornaments.map((o, i) => (
        <motion.path
          key={`o${i}`}
          d={o.d}
          fill="none"
          stroke={o.thread.base}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeDasharray="4 3"
          filter={`url(#thread-${uid})`}
          initial={hiddenAtStart ? { opacity: 0 } : { opacity: 1 }}
          animate={play || reduce ? { opacity: 1 } : undefined}
          transition={{ delay: o.delay, duration: animate ? o.duration : 0 }}
        />
      ))}

      {lines.map((l, i) => {
        const threadName = l.thread === THREADS.gold ? "gold" : "olive";
        const common = {
          x: cx,
          y: l.y,
          textAnchor: "middle" as const,
          direction: l.dir ?? "rtl",
          fontFamily: FONT[l.font],
          fontSize: l.size,
          letterSpacing: l.letterSpacing,
          style: { fontVariantNumeric: "lining-nums" },
        };
        return (
          <g key={i} clipPath={`url(#reveal-${uid}-${i})`}>
            <g filter={`url(#thread-${uid})`}>
              {/* حشو الساتان */}
              <text {...common} fill={`url(#satin-${threadName}-${uid})`}>
                {l.text}
              </text>
              {/* غرز الحدود المتقطعة */}
              <text
                {...common}
                fill="none"
                stroke={l.thread.dark}
                strokeWidth={Math.max(0.9, l.size / 70)}
                strokeDasharray={`${(l.size / 22).toFixed(1)} ${(l.size / 40).toFixed(1)}`}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {l.text}
              </text>
            </g>
            <text {...common} fill="#fff" filter={`url(#sheen-${uid})`} opacity="0.6" aria-hidden>
              {l.text}
            </text>
          </g>
        );
      })}

      {/* الإبرة: بتمشي من اليمين للشمال مع كل سطر */}
      {animate &&
        lines.map((l, i) => (
          <motion.g
            key={`n${i}`}
            initial={{ x: width, opacity: 0 }}
            animate={{ x: [width, 0], opacity: [0, 1, 1, 0] }}
            transition={{
              delay: l.delay,
              duration: l.duration,
              ease: [0.45, 0.05, 0.4, 1],
              opacity: { delay: l.delay, duration: l.duration, times: [0, 0.08, 0.9, 1] },
            }}
            aria-hidden
          >
            <motion.g
              animate={{ y: [0, -l.size * 0.35, 0, -l.size * 0.2, 0] }}
              transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut", delay: l.delay }}
            >
              <line x1={0} y1={l.y - l.size * 0.9} x2={6} y2={l.y - l.size * 0.1} stroke="#9a9a9a" strokeWidth={1.6} strokeLinecap="round" />
              <circle cx={0.6} cy={l.y - l.size * 0.84} r={0.9} fill="#f7f1e3" />
              <path
                d={`M0.6 ${l.y - l.size * 0.84} q -14 -10 -6 -26`}
                stroke={l.thread.base}
                strokeWidth={0.9}
                fill="none"
              />
            </motion.g>
          </motion.g>
        ))}
    </svg>
  );
}
