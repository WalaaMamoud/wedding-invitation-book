"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import Typewriter, { type TypeLine } from "@/components/Typewriter";
import { EVENT } from "@/lib/event";
import Flourish from "@/components/ui/Flourish";

const VIDEO = "/videos/hero.mp4";
const FIRST = "/images/hero-first.webp";


type Phase = "video" | "write" | "done";

/**
 * أول شاشة: فيديو الباب اللي بيتفتح والبجع اللي بيتقابل.
 * لما الفيديو يخلص بيقف على آخر لقطة، والآية تتكتب حرف حرف وتحتها الاسمين.
 */
export default function Hero({ start, onReady }: { start: boolean; onReady?: () => void }) {
  const [blocked, setBlocked] = useState(false);
  const [phase, setPhase] = useState<Phase>("video");
  const [typed, setTyped] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const readyRef = useRef(false);

  const ready = () => {
    if (readyRef.current) return;
    readyRef.current = true;
    onReady?.();
  };

  const play = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true; // لازم يتحط بإيدينا: React مش بيحطه دايماً، والمتصفح مش بيشغّل تلقائي غير الفيديو الصامت
    v.play()
      .then(() => setBlocked(false))
      .catch(() => setBlocked(true)); // المتصفح منع التشغيل التلقائي → زرار تشغيل
  };

  // لو الفيديو حمّل قبل ما React يصحى، أحداث canplay بتكون فاتت علينا
  useEffect(() => {
    if ((videoRef.current?.readyState ?? 0) >= 2) ready();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !start) return;
    v.currentTime = 0;
    play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  const lines = useMemo<TypeLine[]>(() => {
    // المقاسات بأصغر قيمة من عرض وطول الشاشة (cqw/cqh)، علشان الكلام يفضل فوق البجع في الموبايل والكمبيوتر
    const script = "font-script text-olive-dark";
    return [
      ...EVENT.verseLines.map((text, i) => ({
        parts: [{ text }],
        className: "font-display font-bold text-[clamp(18px,min(6.2cqw,4.4cqh),40px)] leading-[1.8] text-olive-dark",
        pauseAfter: i === EVENT.verseLines.length - 1 ? 700 : 380,
      })),
      { dir: "ltr", parts: [{ text: EVENT.groomLatin }], className: `mt-[1cqh] ${script} text-[clamp(44px,min(15.5cqw,9.5cqh),96px)] leading-[1.1]`, pauseAfter: 200 },
      { dir: "ltr", parts: [{ text: "&" }], className: "font-script text-[#9a7533] text-[clamp(26px,min(9cqw,5.5cqh),54px)] leading-[0.9]", pauseAfter: 200 },
      { dir: "ltr", parts: [{ text: EVENT.brideLatin }], className: `${script} text-[clamp(44px,min(15.5cqw,9.5cqh),96px)] leading-[1.1]` },
    ];
  }, []);

  const writing = phase !== "video";

  return (
    <section
      className="relative h-[100svh] w-full overflow-hidden bg-[#e9d6bd]"
      style={{ containerType: "size" }}
      aria-label="بداية الدعوة"
    >
      <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={VIDEO}
          poster={FIRST}
          muted
          playsInline
          preload="auto"
          onCanPlay={ready}
          onLoadedData={ready}
          onEnded={() => setPhase("write")}
          onError={() => {
            ready();
            setPhase("write");
          }}
          aria-hidden
        />
      {blocked && phase === "video" && (
        <button
          type="button"
          onClick={play}
          className="absolute inset-0 z-10 m-auto flex h-16 w-fit items-center gap-2 rounded-full bg-cream/85 px-6 text-lg text-olive-dark shadow-md backdrop-blur-sm"
        >
          <span aria-hidden className="text-gold">▶</span> شغّل الفيديو
        </button>
      )}
      <p className="sr-only">
        فيديو: باب أبيض منقوش بالورد بيتفتح على بحيرة وقت الغروب، وبجعتين بيعوموا ناحية بعض لحد ما رقابهم تعمل شكل قلب.
      </p>

      {/* تفتيح خفيف للسما علشان الكتابة تبان */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 80% 45% at 50% 40%, rgba(255,246,228,0.72), rgba(255,246,228,0) 70%)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: writing ? 1 : 0 }}
        transition={{ duration: 1.2 }}
      />

      {/* الآية والاسمين: بيتكتبوا حرف حرف بعد ما الفيديو يخلص */}
      <div
        className="absolute inset-x-[4%] top-[8%] bottom-[45%] mx-auto flex max-w-[620px] flex-col items-center justify-center text-center"
        style={{ textShadow: "0 0 14px rgba(255,248,232,0.95), 0 0 5px rgba(255,248,232,0.95)" }}
      >
        <p className="sr-only">
          {EVENT.verseLines.join(" ")} — {EVENT.groom} و{EVENT.bride}
        </p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: writing ? 1 : 0 }} transition={{ duration: 1.2 }} className="mb-[1cqh] flex justify-center text-[clamp(16px,min(5cqw,3.4cqh),30px)]">
          <Flourish />
        </motion.div>
        <Typewriter lines={lines} run={writing && start} instant={phase === "done"} speed={75} onDone={() => setTyped(true)} />
      </div>

      {/* Scroll down زي التصميم المرجعي */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-[2.5%] flex justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: typed ? 1 : 0 }}
        transition={{ duration: 0.8 }}
      >
        <span
          dir="ltr"
          className="flex flex-col items-center font-script text-[clamp(26px,7.5cqw,40px)] leading-none text-cream"
          style={{ textShadow: "0 1px 10px rgba(60,72,27,0.85), 0 0 3px rgba(60,72,27,0.7)" }}
        >
          Scroll down
          <svg viewBox="0 0 24 12" className="mt-1 h-3 w-6" style={{ animation: "nudge-down 1.4s ease-in-out infinite" }} aria-hidden>
            <path d="M2 2 L12 10 L22 2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <span className="sr-only">انزل لتحت</span>
      </motion.div>
    </section>
  );
}
