"use client";

import CoverArt from "@/components/ui/CoverArt";
import { motion } from "motion/react";
import { useState } from "react";
import Ornament from "@/components/ui/Ornament";
import { EVENT } from "@/lib/event";

export default function ClosingPage({ active, onRestart }: { active: boolean; onRestart: () => void }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.origin;
    const data = { title: `دعوة زفاف ${EVENT.groom} & ${EVENT.bride}`, text: `${EVENT.skyPhrase} 💍 ${EVENT.dateArabic}`, url };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* الضيف قفل نافذة المشاركة */
    }
  };

  return (
    <div className="absolute inset-0 bg-[#e6dbc9]">
      <CoverArt alt="ورق أوف وايت عليه ورد جبسوفيلا وختم شمع دهبي" />
      <motion.div
        className="absolute left-[8%] right-[30%] top-[18%] bottom-[16%] flex flex-col items-center justify-center gap-4 text-center"
        initial={{ opacity: 0 }}
        animate={active ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 1, delay: active ? 0.4 : 0 }}
      >
        <h2 className="font-display text-[clamp(2rem,9vw,2.8rem)] leading-tight text-olive-dark">شكراً من القلب</h2>
        <p className="text-lg leading-relaxed text-ink">
          وجودكم معانا هو أحلى هدية.
          <br />
          مستنيينكم تشاركونا فرحتنا
        </p>
        <Ornament />
        <p className="font-script text-4xl text-olive" dir="ltr">
          {EVENT.namesLatin}
        </p>
        <button
          type="button"
          onClick={share}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-olive-dark px-6 text-base font-medium text-cream shadow-md transition active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <circle cx="18" cy="5" r="2.6" />
            <circle cx="6" cy="12" r="2.6" />
            <circle cx="18" cy="19" r="2.6" />
            <path d="M8.3 10.8 15.7 6.3M8.3 13.2l7.4 4.5" />
          </svg>
          {copied ? "اتنسخ اللينك ✓" : "شارك الدعوة"}
        </button>
        <button type="button" onClick={onRestart} className="h-11 px-4 text-base text-olive-dark underline underline-offset-4">
          ارجع لأول الدعوة
        </button>
      </motion.div>
    </div>
  );
}
