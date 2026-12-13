"use client";

import { AnimatePresence, motion } from "motion/react";

export default function Preloader({ show, progress }: { show: boolean; progress: number }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="paper-bg fixed inset-0 z-200 flex flex-col items-center justify-center gap-5"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          role="status"
          aria-live="polite"
        >
          <svg viewBox="0 0 100 90" className="h-20 w-20" aria-hidden>
            <motion.path
              d="M50 82 C20 60 6 44 6 26 C6 13 16 5 28 5 C38 5 46 12 50 20 C54 12 62 5 72 5 C84 5 94 13 94 26 C94 44 80 60 50 82 Z"
              fill="none"
              stroke="#b38f45"
              strokeWidth="2.6"
              strokeDasharray="5 3.5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            />
          </svg>
          <p className="font-display text-2xl text-olive-dark">بنجهّزلك الدعوة…</p>
          <div className="h-1.5 w-44 overflow-hidden rounded-full bg-beige" aria-hidden>
            <motion.div className="h-full rounded-full bg-olive" animate={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <span className="sr-only">{Math.round(progress * 100)}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
