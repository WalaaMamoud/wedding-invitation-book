"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useState } from "react";
import Ornament from "@/components/ui/Ornament";
import { EVENT } from "@/lib/event";

export default function ClosingPage({ active }: { active: boolean }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.origin;
    const data = { title: `دعوة زفاف ${EVENT.groom} & ${EVENT.bride}`, text: `${EVENT.tagline} 💍 ${EVENT.dateArabic}`, url };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* الضيف قفل نافذة المشاركة */
    }
  };

  const item = (i: number) => ({
    initial: { opacity: 0, y: 10 },
    animate: active ? { opacity: 1, y: 0 } : undefined,
    transition: { delay: 0.3 + i * 0.25, duration: 0.9 },
  });

  return (
    <div className="absolute inset-0 bg-linen">
      {/* الكوبري والبجع تحت، وأول الصورة بيذوب في لون الصفحة */}
      <div
        className="absolute inset-x-0 bottom-0 aspect-[780/895]"
        style={{ maskImage: "linear-gradient(to bottom, transparent 0%, #000 12%)", WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, #000 12%)" }}
      >
        <Image
          src="/images/closing-bridge.webp"
          alt="كوبري حجر قديم فوق نهر، وحواليه ورد أصفر وأبيض، وبجعتين قدام بعض على المية"
          fill
          sizes="(max-width: 640px) 100vw, 560px"
          className="object-cover"
        />
      </div>

      <div className="absolute inset-x-[8%] top-[7%] flex flex-col items-center gap-[clamp(8px,2.2vw,14px)] text-center">
        <motion.h2 {...item(0)} className="font-display text-[clamp(2rem,9vw,2.8rem)] leading-tight text-olive-dark">
          شكراً من القلب
        </motion.h2>
        <motion.p {...item(1)} className="text-lg leading-relaxed text-[#4a3f2c]">
          وجودكم معانا هو أحلى هدية.
          <br />
          مستنيينكم تشاركونا فرحتنا
        </motion.p>
        <motion.div {...item(2)}>
          <Ornament />
        </motion.div>
        <motion.p {...item(3)} dir="ltr" className="font-script text-[clamp(2.4rem,11vw,3.4rem)] leading-tight text-olive">
          {EVENT.namesLatin}
        </motion.p>
        <motion.button
          {...item(4)}
          type="button"
          onClick={share}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-olive-dark px-7 text-base font-medium text-cream shadow-md transition active:scale-95"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <circle cx="18" cy="5" r="2.6" />
            <circle cx="6" cy="12" r="2.6" />
            <circle cx="18" cy="19" r="2.6" />
            <path d="M8.3 10.8 15.7 6.3M8.3 13.2l7.4 4.5" />
          </svg>
          {copied ? "اتنسخ اللينك ✓" : "شارك الدعوة"}
        </motion.button>
      </div>
    </div>
  );
}
