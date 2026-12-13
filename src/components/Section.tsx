"use client";

import { motion, useInView } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * قسم من الدعوة بنسبة 9:16 (نفس نسبة صور الخلفيات).
 * active = القسم ظاهر قدام الضيف (بيشغّل حركات القسم)، near = قرّب (بيبدأ تحميل الخريطة/التهاني)
 */
export default function Section({
  label,
  children,
}: {
  label: string;
  children: (state: { active: boolean; near: boolean }) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, { amount: 0.45 });
  const near = useInView(ref, { margin: "100% 0px 100% 0px", once: true });

  return (
    <motion.section
      ref={ref}
      aria-label={label}
      className="relative mx-auto aspect-[9/16] w-full max-w-[560px] overflow-hidden"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children({ active, near })}
    </motion.section>
  );
}
