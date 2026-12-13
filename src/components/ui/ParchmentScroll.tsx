import type { ReactNode } from "react";

/**
 * ورقة قديمة ملفوفة (Scroll): بكرتين فوق وتحت بمقابض خشب، وورقة لونها مصفرّ وأطرافها مقطّعة.
 * كلها CSS و SVG، من غير صور.
 */

// حرف الورقة اليمين والشمال متقطّع شوية زي الورق القديم (نقط ثابتة علشان السيرفر والمتصفح يطلعوا نفس الشكل)
const JAG = [0, 0.6, 0.1, 0.9, 0.3, 1.1, 0.2, 0.7, 0, 0.8, 0.4, 1, 0.1, 0.6, 0.3, 0.9, 0, 0.5, 0.2, 0.8, 0];
const EDGE = 1.4; // أقصى عمق للقطع بالـ %
const clip = (() => {
  const n = JAG.length - 1;
  const right = JAG.map((j, i) => `${100 - j * EDGE}% ${(i / n) * 100}%`);
  const left = [...JAG].reverse().map((j, i) => `${j * EDGE}% ${100 - (i / n) * 100}%`);
  return `polygon(${[...right, ...left].join(",")})`;
})();

function Knob({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={`absolute top-1/2 h-[150%] -translate-y-1/2 ${side === "left" ? "right-full -scale-x-100" : "left-full"}`}
      aria-hidden
    >
      <defs>
        <linearGradient id={`wood-${side}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a36" />
          <stop offset="0.35" stopColor="#5e3a20" />
          <stop offset="0.7" stopColor="#3e2412" />
          <stop offset="1" stopColor="#24140a" />
        </linearGradient>
      </defs>
      {/* مقبض خشب مخروط: رقبة، حلقة، وكورة في الآخر */}
      <rect x="0" y="14" width="7" height="12" rx="1.5" fill={`url(#wood-${side})`} />
      <rect x="6" y="9" width="6" height="22" rx="3" fill={`url(#wood-${side})`} />
      <rect x="11" y="15" width="6" height="10" rx="1.5" fill={`url(#wood-${side})`} />
      <ellipse cx="24" cy="20" rx="8" ry="9" fill={`url(#wood-${side})`} />
      <circle cx="33" cy="20" r="3.2" fill={`url(#wood-${side})`} />
      <ellipse cx="22" cy="15" rx="4" ry="2" fill="#c08a5a" opacity="0.45" />
    </svg>
  );
}

function Roll({ position }: { position: "top" | "bottom" }) {
  return (
    <div className="relative z-10 mx-[3%] h-[clamp(20px,6vw,32px)] shrink-0">
      <div
        className="absolute inset-0 rounded-[999px] shadow-[0_4px_8px_rgba(70,45,20,0.35)]"
        style={{
          background:
            "linear-gradient(180deg, #b39a72 0%, #e4d3b0 22%, #f5ead2 42%, #e8d8b8 60%, #c4aa80 82%, #8e7350 100%)",
        }}
      />
      {/* الورقة الملفوفة: خط رفيع بيبيّن طبقات اللف */}
      <div
        className={`absolute inset-x-[2%] h-px bg-[#9c8058]/40 ${position === "top" ? "bottom-[28%]" : "top-[28%]"}`}
      />
      <Knob side="left" />
      <Knob side="right" />
    </div>
  );
}

export default function ParchmentScroll({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative flex flex-col px-[5%] ${className}`}>
      <Roll position="top" />
      {/* ضل الورقة: box-shadow عادي ورا الورقة (أخف بكتير من فلتر drop-shadow على الموبايل) */}
      <div className="pointer-events-none absolute inset-x-[calc(5%+6%)] inset-y-[4%] rounded-sm shadow-[0_10px_22px_rgba(70,45,20,0.3)]" aria-hidden />
      <div
        className="relative -my-[2%] mx-[6%] flex flex-1 flex-col items-center justify-center"
        style={{
          clipPath: clip,
          background:
            "radial-gradient(ellipse 70% 60% at 50% 45%, #f8f0de 0%, #f1e4c8 55%, #e3cfa6 85%, #d6bd8e 100%)",
          boxShadow: "inset 0 0 40px rgba(150,110,55,0.35)",
        }}
      >
        {/* ضل تحت البكرة اللي فوق، ونقط خفيفة تدّي إحساس الورق القديم */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[6%] bg-gradient-to-b from-[#8e7350]/30 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[5%] bg-gradient-to-t from-[#8e7350]/25 to-transparent" />
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 22%, rgba(160,120,60,0.18) 0 6%, transparent 14%), radial-gradient(circle at 82% 70%, rgba(160,120,60,0.16) 0 5%, transparent 13%), radial-gradient(circle at 60% 12%, rgba(160,120,60,0.12) 0 4%, transparent 10%)",
          }}
        />
        <div className="relative flex w-full flex-col items-center py-[7%]">{children}</div>
      </div>
      <Roll position="bottom" />
    </div>
  );
}
