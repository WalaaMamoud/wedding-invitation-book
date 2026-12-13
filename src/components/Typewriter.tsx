"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * كتابة حرف حرف لنص عربي، كإن حد بيكتب.
 * - التقسيم بالـ graphemes: الحرف وتشكيله يظهروا مع بعض
 * - كل سطر جوه صندوق بعرض السطر الكامل (نسخة مخفية)، والجزء المكتوب لازق في أول السطر (يمين)،
 *   فالحروف بتظهر في مكانها النهائي والسطور ماتتحركش وهي بتتكتب
 * - السطر ممكن يتقسم أجزاء بستايلات مختلفة (مثلاً أول حرف من الاسم أكبر)
 */

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("ar", { granularity: "grapheme" }) : null;
const graphemes = (s: string) => (segmenter ? Array.from(segmenter.segment(s), (g) => g.segment) : Array.from(s));

export type TypePart = { text: string; className?: string };
/** dir="ltr" للسطور الإنجليزي: الكتابة تبدأ من الشمال */
export type TypeLine = { parts: TypePart[]; className?: string; pauseAfter?: number; dir?: "ltr" | "rtl" };

export default function Typewriter({
  lines,
  run,
  speed = 60,
  instant = false,
  onDone,
}: {
  lines: TypeLine[];
  /** يبدأ لما تبقى true، ويرجع من الأول لما تبقى false */
  run: boolean;
  speed?: number;
  instant?: boolean;
  onDone?: () => void;
}) {
  const split = useMemo(() => lines.map((l) => l.parts.map((p) => graphemes(p.text))), [lines]);
  const lineLen = split.map((parts) => parts.reduce((n, g) => n + g.length, 0));
  const total = lineLen.reduce((a, b) => a + b, 0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!run) {
      setCount(0);
      return;
    }
    if (instant) {
      setCount(total);
      onDone?.();
      return;
    }
    let shown = 0;
    let timer: ReturnType<typeof setTimeout>;
    const ends = lineLen.map((_, i) => lineLen.slice(0, i + 1).reduce((a, b) => a + b, 0));
    const step = () => {
      shown++;
      setCount(shown);
      if (shown >= total) return onDone?.();
      // وقفة في آخر كل سطر، وتفاوت بسيط في السرعة علشان الإيقاع يبقى طبيعي زي الكتابة بالإيد
      const lineEnd = ends.indexOf(shown);
      const pause = lineEnd >= 0 ? (lines[lineEnd].pauseAfter ?? 420) : 0;
      timer = setTimeout(step, speed * (0.7 + Math.random() * 0.6) + pause);
    };
    timer = setTimeout(step, speed);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, instant, total, speed]);

  let remaining = count;
  return (
    <div className="flex flex-col items-center">
      {split.map((parts, i) => (
        <span key={i} dir={lines[i].dir} className={`relative inline-block whitespace-nowrap ${lines[i].className ?? ""}`}>
          {/* نسخة مخفية بتحجز مكان السطر الكامل */}
          <span className="invisible">
            {lines[i].parts.map((p, j) => (
              <span key={j} className={p.className}>
                {p.text}
              </span>
            ))}
          </span>
          {/* الجزء اللي اتكتب لحد دلوقتي */}
          <span
            className={`absolute inset-y-0 ${lines[i].dir === "ltr" ? "left-0 text-left" : "right-0 text-right"}`}
            aria-hidden
          >
            {parts.map((g, j) => {
              const n = Math.max(0, Math.min(g.length, remaining));
              remaining -= g.length;
              return n > 0 ? (
                <span key={j} className={lines[i].parts[j].className}>
                  {g.slice(0, n).join("")}
                </span>
              ) : null;
            })}
          </span>
        </span>
      ))}
    </div>
  );
}
