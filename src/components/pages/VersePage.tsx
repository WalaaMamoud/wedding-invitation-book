"use client";

import Image from "next/image";
import { motion } from "motion/react";
import Ornament from "@/components/ui/Ornament";
import { EVENT } from "@/lib/event";

export default function VersePage({ active }: { active: boolean }) {
  const item = (i: number) => ({
    initial: { opacity: 0, y: 8 },
    animate: active ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 },
    transition: { delay: active ? 0.5 + i * 0.25 : 0, duration: 0.8 },
  });
  return (
    <div className="absolute inset-0 bg-white">
      <Image
        src="/images/verse.webp"
        alt="إطار أبيض منقوش بالورد، فوقه البسملة والآية الكريمة: ومن آياته أن خلق لكم من أنفسكم أزواجاً لتسكنوا إليها وجعل بينكم مودة ورحمة إن في ذلك لآيات لقوم يتفكرون. وتحت رسمة عريس وعروسة"
        fill
        sizes="(max-width: 640px) 100vw, 560px"
        className="object-cover"
      />
      <div className="absolute inset-x-[14%] top-[27%] flex flex-col items-center gap-3 text-center text-ink">
        <motion.p {...item(0)} className="text-base text-olive-soft">بكل الحب والفرح</motion.p>
        <motion.h2 {...item(1)} className="font-display text-[clamp(2.2rem,11vw,3.4rem)] leading-tight text-olive-dark">
          {EVENT.groom} <span className="text-gold">&</span> {EVENT.bride}
        </motion.h2>
        <motion.p {...item(2)} className="text-lg font-medium leading-relaxed">
          يتشرفان بدعوتكم لحضور حفل زفافهما
        </motion.p>
        <motion.div {...item(3)}>
          <Ornament />
        </motion.div>
        <motion.p {...item(4)} className="text-base leading-relaxed">
          وذلك يوم {EVENT.dateArabic}
          <br />
          في تمام السابعة والنصف مساءً
        </motion.p>
      </div>
    </div>
  );
}
