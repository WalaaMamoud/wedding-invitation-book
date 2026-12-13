"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

/** سهم على الجنب بيظهر لما الضيف يوصل لآخر الدعوة، ويرجّعه لأولها بسكرول هادي */
export default function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => {
      const end = document.documentElement.scrollHeight - window.innerHeight;
      setShow(end > 0 && window.scrollY > end - window.innerHeight * 0.5);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const goTop = () => {
    const content = document.getElementById("invite-content");
    const from = window.scrollY;
    if (!content || from === 0) return window.scrollTo({ top: 0 });
    // الحيلة: نروح لأول الصفحة فوراً، ونشد المحتوى لفوق بنفس المسافة، وبعدين ننزّله بحركة transform.
    // الـ transform بيشتغل على كارت الشاشة، فالسكرول يبان هادي وناعم حتى على الموبايلات الضعيفة
    // (لو حرّكنا scrollTo كل فريم المتصفح بيعيد رسم الصفحة كل مرة وبيقطّع)
    const duration = Math.min(3000, Math.max(1800, from * 0.45));
    window.scrollTo({ top: 0, behavior: "instant" });
    const anim = content.animate([{ transform: `translateY(${-from}px)` }, { transform: "translateY(0)" }], {
      duration,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    });
    // لو الضيف لمس الشاشة أو لف الماوس في النص: نوقف ونسيبه في المكان اللي وصله
    const stop = () => {
      const m = new DOMMatrixReadOnly(getComputedStyle(content).transform);
      anim.cancel();
      window.scrollTo({ top: -m.m42, behavior: "instant" });
    };
    const opts = { once: true, passive: true } as const;
    window.addEventListener("wheel", stop, opts);
    window.addEventListener("touchstart", stop, opts);
    anim.onfinish = () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={goTop}
          aria-label="ارجع لأول الدعوة"
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-150 flex h-12 w-12 items-center justify-center rounded-full border border-gold/70 bg-olive-dark text-cream shadow-[0_6px_16px_rgba(40,30,10,0.35)] sm:right-[max(1rem,calc(50%-280px-4.5rem))]"
          initial={{ opacity: 0, y: 16, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.85 }}
          transition={{ duration: 0.45 }}
        >
          <motion.svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
          </motion.svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
