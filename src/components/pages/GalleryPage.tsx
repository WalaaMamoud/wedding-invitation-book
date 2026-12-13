"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import Ornament from "@/components/ui/Ornament";

const PHOTOS = [
  { src: "/images/gallery-1.webp", alt: "لوحة زيتية: عريس ماسك إيد عروسته وهما نازلين على سلالم قصر، وفستانها الطويل منوّر ومفرود وراها", tilt: -2.2 },
  { src: "/images/gallery-2.webp", alt: "جزمة العريس السودا وصندل العروسة الأبيض بفيونكة، وعلى كل واحدة دبلة دهب في ضوء الشمس", tilt: 1.8 },
  { src: "/images/gallery-3.webp", alt: "العريس والعروسة واقفين ضهرهم لينا قدام حيطة حجر عليها ورد أبيض، وطرحتها الطويلة بتلمع", tilt: 1.6 },
  { src: "/images/gallery-4.webp", alt: "إيد العروسة بكُم دانتيل ماسكة إيد العريس، وفي إيدها التانية بوكيه ورد أبيض", tilt: -1.8 },
];

/** ركن دهبي زي أركان ألبومات الصور القديمة */
function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`absolute h-[14%] w-[14%] ${className}`} aria-hidden>
      <path d="M0 0 H20 L0 20 Z" fill="#b38f45" opacity="0.9" />
      <path d="M3 3 H13 L3 13 Z" fill="none" stroke="#f3e3bd" strokeWidth="0.8" opacity="0.8" />
    </svg>
  );
}

export default function GalleryPage({ active }: { active: boolean }) {
  // الحركة تشتغل أول مرة الصفحة تظهر وبس، والصور تفضل ظاهرة بعد كده
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (active) setShown(true);
  }, [active]);

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-[3%] bg-sand px-[6%]"
    >
      <motion.h2
        className="text-balance text-center font-display text-[clamp(1.45rem,6.4vw,2rem)] leading-[1.7] text-[#5a4026]"
        initial={{ opacity: 0, y: -10 }}
        animate={shown ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 1 }}
      >
        كان لكلٍ منا طريق،
        <br />
        حتى جمعنا القدر لنكمل الطريق معًا
      </motion.h2>

      <div className="grid w-full grid-cols-2 gap-x-[5%] gap-y-[3.5%]">
        {PHOTOS.map((p, i) => (
          <motion.figure
            key={p.src}
            className="relative bg-[#f8f1e4] p-[5%] pb-[9%] shadow-[0_8px_18px_rgba(70,45,20,0.35)]"
            // صورة قديمة بتتحمّض: بتبتدي بني باهت ومش واضحة، وبعدين ألوانها ترجع وتتعدل في مكانها
            initial={{ opacity: 0, y: 34, scale: 0.9, rotate: p.tilt * 3 }}
            animate={shown ? { opacity: 1, y: 0, scale: 1, rotate: p.tilt } : undefined}
            transition={{ delay: 0.3 + i * 0.45, duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative aspect-[3/4] overflow-hidden bg-[#3b2c1c]">
              <motion.div
                className="absolute inset-0"
                initial={{ filter: "sepia(1) blur(6px) brightness(1.35) contrast(0.8)" }}
                animate={shown ? { filter: "sepia(0) blur(0px) brightness(1) contrast(1)" } : undefined}
                transition={{ delay: 0.6 + i * 0.45, duration: 2.2, ease: "easeOut" }}
                // بعد ما الصورة تتحمّض نشيل الفلتر خالص، علشان الزووم البطيء مايتقلش على الموبايل
                onAnimationComplete={() => {
                  const el = document.getElementById(`gallery-dev-${i}`);
                  if (el) el.style.filter = "none";
                }}
                id={`gallery-dev-${i}`}
              >
                {/* زووم بطيء جداً بعد ما الصورة تظهر (Ken Burns) */}
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1, x: "0%" }}
                  animate={shown ? { scale: 1.09, x: i % 2 ? "-2%" : "2%" } : undefined}
                  transition={{ delay: 2 + i * 0.45, duration: 14, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
                >
                  <Image src={p.src} alt={p.alt} fill sizes="(max-width: 640px) 44vw, 250px" className="object-cover" />
                </motion.div>
              </motion.div>
              {/* لمعة خفيفة بتعدّي على الصورة مرة واحدة وهي بتظهر */}
              <motion.div
                className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                initial={{ left: "-60%" }}
                animate={shown ? { left: "120%" } : undefined}
                transition={{ delay: 1.6 + i * 0.45, duration: 1.1, ease: "easeInOut" }}
                aria-hidden
              />
            </div>
            <Corner className="left-0 top-0" />
            <Corner className="right-0 top-0 -scale-x-100" />
            <Corner className="bottom-0 left-0 -scale-y-100" />
            <Corner className="bottom-0 right-0 -scale-100" />
          </motion.figure>
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={shown ? { opacity: 1 } : undefined} transition={{ delay: 2.4, duration: 1 }}>
        <Ornament />
      </motion.div>
    </div>
  );
}
