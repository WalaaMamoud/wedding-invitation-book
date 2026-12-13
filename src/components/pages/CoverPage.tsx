"use client";

import CoverArt from "@/components/ui/CoverArt";
import { motion } from "motion/react";
import Embroidery, { THREADS } from "@/components/Embroidery";
import { EVENT } from "@/lib/event";

export default function CoverPage({ play, onOpen, onLoad }: { play: boolean; onOpen: () => void; onLoad?: () => void }) {
  return (
    <div className="absolute inset-0 bg-[#e6dbc9]">
      {/* صورة الغلاف معكوسة (الورد والختم يمين). أطرافها بتدوب في لون الورق */}
      <CoverArt alt="غلاف الدعوة: ورق أوف وايت، على يمينه شريطة تول وورد جبسوفيلا وختم شمع دهبي عليه شجرة، وإطار دهبي رفيع" priority onLoad={onLoad} />

      {/* الكتابة المطرزة جوه الإطار الدهبي (المساحة الفاضية شمال الورد) */}
      <div className="absolute left-[8%] right-[30%] top-[20%] bottom-[24%]">
        <Embroidery
          play={play}
          width={300}
          height={440}
          title={`${EVENT.groomInitial} و ${EVENT.brideInitial}، ${EVENT.dateDots}، ${EVENT.groom} و ${EVENT.bride}`}
          lines={[
            { text: `${EVENT.groomInitial} & ${EVENT.brideInitial}`, y: 130, size: 104, font: "display", thread: THREADS.olive, delay: 0.5, duration: 1.8 },
            { text: EVENT.dateDots, y: 250, size: 34, font: "serif", thread: THREADS.gold, dir: "ltr", letterSpacing: 1, delay: 2.4, duration: 1.1 },
            { text: `${EVENT.groom} & ${EVENT.bride}`, y: 360, size: 54, font: "display", thread: THREADS.olive, delay: 3.6, duration: 1.6 },
          ]}
          ornaments={[
            // فواصل صغيرة بغرز متقطعة
            { d: "M70 190 Q110 178 150 190 Q190 202 230 190", delay: 2.2, duration: 0.6, thread: THREADS.gold },
            { d: "M95 296 L205 296 M150 288 l6 8 l-6 8 l-6 -8 z", delay: 3.4, duration: 0.6, thread: THREADS.gold },
          ]}
        />
      </div>

      <motion.button
        type="button"
        onClick={onOpen}
        className="absolute bottom-[14%] left-[8%] right-[30%] mx-auto flex h-12 items-center justify-center gap-2 rounded-full text-base font-medium text-olive-dark"
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : undefined}
        transition={{ delay: 5.2, duration: 0.8 }}
      >
        <span className="keep-motion-soft inline-block" style={{ animation: "soft-pulse 2.2s ease-in-out infinite" }}>
          اضغط لفتح الدعوة
        </span>
        <span aria-hidden className="keep-motion-soft inline-block text-gold" style={{ animation: "nudge-left 1.6s ease-in-out infinite" }}>
          ←
        </span>
      </motion.button>
    </div>
  );
}
