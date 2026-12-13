"use client";

import {
  animate,
  motionValue,
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type BookPage = {
  id: string;
  label: string;
  render: (ctx: { active: boolean; near: boolean; goNext: () => void; goTo: (i: number) => void }) => ReactNode;
};

type Props = {
  pages: BookPage[];
  /** يتنادى قبل ما الصفحة تتقلب (مثلاً لتشغيل الأغنية مع فتح الغلاف) */
  onBeforeFlip?: (from: number, to: number) => void;
  onPageChange?: (index: number) => void;
};

// عناصر مش المفروض تبدأ سحب الصفحة
const INTERACTIVE = "input, textarea, select, button, a, iframe, label, [data-no-flip]";

/**
 * كتاب عربي: الكعب على اليمين، والصفحة بتتقلب من الشمال لليمين حوالين الحافة اليمين.
 * زاوية 0 = الصفحة مفتوحة قدامك، 180 = اتقلبت.
 */
export default function Book({ pages, onBeforeFlip, onPageChange }: Props) {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const angles = useRef<MotionValue<number>[]>(pages.map(() => motionValue(0)));
  const busy = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const settle = useCallback(
    (pageIdx: number, to: 0 | 180, velocity = 0) =>
      new Promise<void>((resolve) => {
        animate(angles.current[pageIdx], to, {
          type: "spring",
          stiffness: reduce ? 300 : 70,
          damping: reduce ? 40 : 16,
          mass: 0.9,
          velocity,
          restDelta: 0.5,
          onComplete: resolve,
        });
      }),
    [reduce],
  );

  const commit = useCallback(
    (i: number) => {
      indexRef.current = i;
      setIndex(i);
      onPageChange?.(i);
    },
    [onPageChange],
  );

  const goNext = useCallback(async () => {
    const i = indexRef.current;
    if (i >= pages.length - 1 || busy.current) return;
    busy.current = true;
    onBeforeFlip?.(i, i + 1);
    commit(i + 1);
    await settle(i, 180);
    busy.current = false;
  }, [pages.length, onBeforeFlip, settle, commit]);

  const goPrev = useCallback(async () => {
    const i = indexRef.current;
    if (i <= 0 || busy.current) return;
    busy.current = true;
    onBeforeFlip?.(i, i - 1);
    commit(i - 1);
    await settle(i - 1, 0);
    busy.current = false;
  }, [onBeforeFlip, settle, commit]);

  const goTo = useCallback(
    (target: number) => {
      const i = indexRef.current;
      if (target === i) return;
      angles.current.forEach((a, k) => a.set(k < target ? 180 : 0));
      commit(target);
    },
    [commit],
  );

  // الكيبورد: السهم الشمال = التالي (اتجاه القراءة العربي)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select")) return;
      if (e.key === "ArrowLeft" || e.key === "PageDown") goNext();
      if (e.key === "ArrowRight" || e.key === "PageUp") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  // ===== السحب =====
  const drag = useRef<{
    x: number;
    y: number;
    t: number;
    mode: "none" | "pending" | "next" | "prev";
    page: number;
    width: number;
    lastX: number;
    lastT: number;
  } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    if (busy.current) return;
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    const width = containerRef.current?.offsetWidth ?? 360;
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, mode: "pending", page: -1, width, lastX: e.clientX, lastT: e.timeStamp };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.mode === "none") return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.mode === "pending") {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null; // سكرول رأسي جوه الصفحة
        return;
      }
      const i = indexRef.current;
      if (dx > 0 && i < pages.length - 1) {
        d.mode = "next";
        d.page = i;
        onBeforeFlip?.(i, i + 1);
      } else if (dx < 0 && i > 0) {
        d.mode = "prev";
        d.page = i - 1;
      } else {
        drag.current = null;
        return;
      }
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    }
    const p = Math.min(Math.max(dx / d.width, -1), 1);
    const a = d.mode === "next" ? p * 180 : 180 + p * 180;
    angles.current[d.page].set(Math.min(180, Math.max(0, a)));
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
  };

  const endDrag = async (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.mode === "pending") {
      // ضغطة: الشمال = التالي، اليمين = السابق
      if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const rel = (e.clientX - rect.left) / rect.width;
      if (indexRef.current === 0 || rel < 0.5) goNext();
      else goPrev();
      return;
    }
    if (d.mode === "none") return;
    const angle = angles.current[d.page].get();
    const dt = Math.max(e.timeStamp - d.lastT, 1);
    const vx = (e.clientX - d.lastX) / dt; // px/ms
    busy.current = true;
    if (d.mode === "next") {
      const done = angle > 60 || vx > 0.5;
      if (done) {
        onBeforeFlip?.(d.page, d.page + 1); // pointerup تفاعل حقيقي، فيسمح بتشغيل الصوت
        commit(d.page + 1);
      }
      await settle(d.page, done ? 180 : 0);
    } else {
      const done = angle < 120 || vx < -0.5;
      if (done) commit(d.page);
      await settle(d.page, done ? 0 : 180);
    }
    busy.current = false;
  };

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full select-none"
      style={{ perspective: "2200px", touchAction: "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={() => {
        const d = drag.current;
        drag.current = null;
        if (d && (d.mode === "next" || d.mode === "prev")) settle(d.page, d.mode === "next" ? 0 : 180);
      }}
      aria-roledescription="كتاب"
    >
      {pages.map((p, i) => (
        <Leaf
          key={p.id}
          angle={angles.current[i]}
          zIndex={pages.length - i}
          visible={Math.abs(i - index) <= 1}
          reduce={reduce}
          isCover={i === 0}
          label={`${p.label} — صفحة ${i + 1} من ${pages.length}`}
          hidden={i !== index}
        >
          {p.render({ active: i === index, near: Math.abs(i - index) <= 1, goNext, goTo })}
        </Leaf>
      ))}

      {/* أزرار تنقل واضحة (لإمكانية الوصول ولمن لا يحب السحب) */}
      {index > 0 && (
        <div className="pointer-events-none absolute inset-x-0 -bottom-14 z-100 flex items-center justify-between px-2" dir="rtl">
          <button
            type="button"
            onClick={goPrev}
            className="pointer-events-auto flex h-11 min-w-11 items-center justify-center rounded-full bg-cream/80 px-4 text-olive-dark shadow"
            aria-label="الصفحة السابقة"
          >
            <span aria-hidden>→</span>
          </button>
          <span className="rounded-full bg-cream/70 px-3 py-1 text-sm text-olive-dark" aria-live="polite">
            صفحة {index + 1} من {pages.length}
          </span>
          <button
            type="button"
            onClick={goNext}
            disabled={index >= pages.length - 1}
            className="pointer-events-auto flex h-11 min-w-11 items-center justify-center rounded-full bg-cream/80 px-4 text-olive-dark shadow disabled:opacity-40"
            aria-label="الصفحة التالية"
          >
            <span aria-hidden>←</span>
          </button>
        </div>
      )}
    </div>
  );
}

function Leaf({
  angle,
  zIndex,
  visible,
  reduce,
  isCover,
  label,
  hidden,
  children,
}: {
  angle: MotionValue<number>;
  zIndex: number;
  visible: boolean;
  reduce: boolean;
  isCover: boolean;
  label: string;
  hidden: boolean;
  children: ReactNode;
}) {
  const rotateY = useTransform(angle, (a) => (reduce ? 0 : a));
  const opacity = useTransform(angle, (a) => (reduce ? 1 - a / 180 : a >= 179.5 ? 0 : 1));
  // ظل على وش الصفحة وهي بتتقلب، وإضاءة على ضهرها
  const shade = useTransform(angle, [0, 90, 180], [0, 0.35, 0]);
  const lift = useTransform(angle, [0, 90, 180], [0, 1, 0]);
  const shadow = useTransform(lift, (l) => `0 ${4 + l * 18}px ${18 + l * 40}px rgba(40,30,10,${0.18 + l * 0.2})`);

  return (
    <motion.section
      aria-label={label}
      aria-hidden={hidden}
      inert={hidden}
      className="absolute inset-0"
      style={{
        zIndex,
        rotateY,
        opacity,
        transformOrigin: "right center",
        transformStyle: "preserve-3d",
        visibility: visible ? "visible" : "hidden",
        willChange: "transform",
      }}
    >
      {/* الوش */}
      <motion.div
        className={`absolute inset-0 overflow-hidden ${isCover ? "rounded-l-md rounded-r-sm" : "rounded-l-sm"}`}
        style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", boxShadow: shadow }}
      >
        {children}
        {/* ظل الكعب (يمين) */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-linear-to-l from-black/15 to-transparent" />
        <motion.div className="pointer-events-none absolute inset-0 bg-linear-to-l from-black/40 to-transparent" style={{ opacity: shade }} />
      </motion.div>
      {/* الضهر */}
      <div
        className="paper-bg absolute inset-0 rounded-r-sm"
        style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
      >
        <div className="absolute inset-0 bg-linear-to-r from-black/10 via-transparent to-transparent" />
      </div>
    </motion.section>
  );
}
