"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { useMemo } from "react";
import { EVENT } from "@/lib/event";

// أرقام عشوائية ثابتة (seeded) علشان الشكل مايتغيرش مع كل رندر
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const SWAN_IMG = "/images/swans.webp";

export default function SwanPage({ active, onLoad }: { active: boolean; onLoad?: () => void }) {
  const petals = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 16 }, (_, i) => ({
      left: 6 + r() * 86,
      size: 12 + r() * 12,
      duration: 10 + r() * 8,
      delay: -r() * 16,
      drift: `${(r() - 0.5) * 120}px`,
      spin: `${(r() > 0.5 ? 1 : -1) * (200 + r() * 360)}deg`,
      sway: 2.6 + r() * 2,
      tint: i % 3 === 0 ? "#f6dcc4" : "#fffaf0",
    }));
  }, []);

  const sparkles = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 18 }, () => ({
      left: 18 + r() * 64,
      top: 14 + r() * 55,
      size: 2 + r() * 3,
      duration: 2.4 + r() * 2.6,
      delay: -r() * 4,
    }));
  }, []);

  return (
    <div className={`absolute inset-0 overflow-hidden bg-[#efe3cf] ${active ? "" : "paused"}`} style={{ containerType: "size" }}>
      <Image
        src={SWAN_IMG}
        alt="قوس رخام منقوش تحته بحيرة هادية عليها بجعتين متقابلتين، وحواليهم ورد خوخي وأبيض، وبتلات طايرة وأشعة نور"
        fill
        sizes="(max-width: 640px) 100vw, 560px"
        className="object-cover"
        priority
        onLoad={onLoad}
      />

      {/* أشعة النور من فوق شمال */}
      <div className="pointer-events-none absolute inset-0 mix-blend-screen" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute -top-[10%] h-[85%] origin-top-left"
            style={{
              width: `${10 + i * 4}%`,
              left: `${-6 + i * 9}%`,
              transform: `rotate(${-28 + i * 4}deg)`,
              background: "linear-gradient(to bottom, rgba(255,247,225,0.75), rgba(255,247,225,0) 85%)",
              filter: "blur(10px)",
              animation: `rays ${5 + i * 1.3}s ease-in-out ${i * 0.9}s infinite`,
            }}
          />
        ))}
      </div>

      {/* ذرات لامعة */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {sparkles.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              background: "radial-gradient(circle, #fff 0%, #fff6d8 40%, rgba(255,240,200,0) 70%)",
              boxShadow: "0 0 6px 2px rgba(255,244,214,0.7)",
              animation: `twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* دواير مية ناعمة تحت كل بجعة */}
      {[41, 61].map((x, k) => (
        <div key={x} className="pointer-events-none absolute h-0 w-0" style={{ left: `${x}%`, top: "80.5%" }} aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="absolute rounded-[50%]"
              style={{
                width: "30cqw",
                height: "3.6cqw",
                marginLeft: "-15cqw",
                marginTop: "-1.8cqw",
                border: "1.5px solid rgba(255,255,255,0.55)",
                filter: "blur(0.6px)",
                animation: `ripple 6s ease-out ${i * 2 + k}s infinite`,
              }}
            />
          ))}
        </div>
      ))}

      {/* البجع بيتمايل: نسخة من نفس الصورة بماسك ناعم حوالين البجعتين */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage: `url(${SWAN_IMG})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          maskImage: "radial-gradient(ellipse 27% 8.5% at 51% 77%, #000 70%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 27% 8.5% at 51% 77%, #000 70%, transparent 100%)",
          transformOrigin: "51% 82%",
          animation: "swan-bob 5.5s ease-in-out infinite",
        }}
      />

      {/* بتلات بتقع وتلف */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {petals.map((p, i) => (
          <div
            key={i}
            className="absolute top-0 h-full"
            style={{
              left: `${p.left}%`,
              width: p.size,
              ["--drift" as string]: p.drift,
              ["--spin" as string]: p.spin,
              animation: `petal-fall ${p.duration}s linear ${p.delay}s infinite`,
            }}
          >
            <div style={{ animation: `petal-sway ${p.sway}s ease-in-out infinite` }}>
              <svg width={p.size} height={p.size} viewBox="0 0 20 20">
                <path
                  d="M10 1 C15 5 17 11 10 19 C3 11 5 5 10 1 Z"
                  fill={p.tint}
                  stroke="#e8cfae"
                  strokeWidth="0.6"
                  opacity="0.95"
                />
                <path d="M10 4 Q10.6 11 10 17" stroke="#ecd5b5" strokeWidth="0.5" fill="none" />
              </svg>
            </div>
          </div>
        ))}
      </div>

      {/* الجملة في السما جوه القوس */}
      <motion.p
        className="absolute inset-x-[18%] top-[29%] text-center font-display leading-snug text-olive-dark"
        style={{
          fontSize: "clamp(1.9rem, 9vw, 3rem)",
          textShadow: "0 0 18px rgba(255,248,232,0.95), 0 0 6px rgba(255,248,232,0.9)",
        }}
        initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
        animate={active ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 10, filter: "blur(4px)" }}
        transition={{ delay: active ? 0.9 : 0, duration: 1.6, ease: "easeOut" }}
      >
        {EVENT.skyPhrase}
      </motion.p>

      {/* قلّب الصفحة */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[3%] flex justify-center">
        <span className="flex items-center gap-2 rounded-full bg-cream/80 px-4 py-2 text-base text-olive-dark shadow-sm backdrop-blur-sm">
          قلّب الصفحة
          <span aria-hidden className="inline-block text-gold" style={{ animation: "nudge-left 1.4s ease-in-out infinite" }}>
            ←
          </span>
        </span>
      </div>
    </div>
  );
}
