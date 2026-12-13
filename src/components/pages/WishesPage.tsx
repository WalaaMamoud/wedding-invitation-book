"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { MAX_WISH, useWishes } from "@/hooks/useWishes";
import { EVENT } from "@/lib/event";
import Image from "next/image";

type View = "seal" | "form" | "done" | "wall";

const timeAgo = (iso: string) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ar-EG", { numeric: "auto" });
  if (s < 60) return "دلوقتي";
  if (s < 3600) return rtf.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), "hour");
  return rtf.format(-Math.floor(s / 86400), "day");
};

// ===== الحقول والزراير: حروف دايرية وضل خفيف تحت كل واحد، والكلام زيتي غامق زي باقي الدعوة =====
const SHADOW = "shadow-[0_4px_12px_rgba(60,72,27,0.16)]";
const FIELD =
  `w-full rounded-2xl border border-olive/25 bg-[#fdf9f1] px-4 font-quran text-lg text-olive-dark placeholder:text-olive-dark/45 ${SHADOW} transition ` +
  "focus:border-olive/60 focus:outline-none focus-visible:outline-none focus:shadow-[0_4px_14px_rgba(60,72,27,0.2),0_0_0_3px_rgba(75,90,36,0.15)]";
// زرار زيتي مليان والكلام اللي جواه بلون خلفية الصفحة
const BTN = `inline-flex items-center justify-center rounded-full bg-olive-dark px-6 text-base font-medium text-linen ${SHADOW} transition active:scale-95 disabled:opacity-45`;
const BTN_OUTLINE = `inline-flex items-center justify-center rounded-full border border-olive/40 bg-[#fdf9f1] px-5 text-base text-olive-dark ${SHADOW}`;

/** ختم شمع زيتي مكتوب عليه RSVP بالدهبي، زي ختم الجوابات القديمة */
function WaxSeal() {
  // حرف الشمع متموّج شوية زي الشمع لما يتفرد
  const blob = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = 47 + (i % 3 === 0 ? 2.6 : i % 2 ? -1.2 : 1);
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="wax" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#6f8236" />
          <stop offset="0.5" stopColor="#4b5a24" />
          <stop offset="1" stopColor="#27300f" />
        </radialGradient>
        <linearGradient id="sealGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e2b8" />
          <stop offset="0.5" stopColor="#dcbc84" />
          <stop offset="1" stopColor="#b08a4f" />
        </linearGradient>
      </defs>
      <polygon points={blob} fill="url(#wax)" stroke="#27300f" strokeWidth="0.6" strokeLinejoin="round" />
      {/* الحتة المضغوطة في النص */}
      <circle cx="50" cy="50" r="34" fill="none" stroke="#27300f" strokeOpacity="0.6" strokeWidth="2.4" />
      <circle cx="50" cy="50" r="32.5" fill="none" stroke="#8fa04f" strokeOpacity="0.45" strokeWidth="0.8" />
      <circle cx="50" cy="50" r="28" fill="none" stroke="url(#sealGold)" strokeWidth="0.7" strokeDasharray="1.2 1.6" />
      <text
        x="50"
        y="55"
        textAnchor="middle"
        direction="ltr"
        fontFamily="var(--font-cormorant), Georgia, serif"
        fontSize="17"
        fontWeight="600"
        letterSpacing="1"
        fill="url(#sealGold)"
      >
        RSVP
      </text>
      <path d="M40 61 C 45 64, 55 64, 60 61" stroke="url(#sealGold)" strokeWidth="0.8" fill="none" />
      <path d="M50 60.5 l1.4 1.4 -1.4 1.4 -1.4 -1.4 z" fill="url(#sealGold)" />
      {/* لمعة خفيفة */}
      <ellipse cx="36" cy="30" rx="10" ry="5" fill="#fff" opacity="0.15" transform="rotate(-30 36 30)" />
    </svg>
  );
}

export default function WishesPage({ near }: { near: boolean }) {
  // نبدأ التحميل والاشتراك أول ما الضيف يقرّب، ونفضل مشتركين بعدها
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (near) setEnabled(true);
  }, [near]);
  const { wishes, state, reload, add } = useWishes(enabled);

  const [view, setView] = useState<View>("seal");
  const [name, setName] = useState("");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSend = name.trim().length > 0 && attending !== null && !sending;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    setSending(true);
    setError(null);
    try {
      await add(name, message, { attending: attending!, guests });
      setView("done");
      if (attending) {
        const confetti = (await import("canvas-confetti")).default;
        confetti({ particleCount: 110, spread: 75, origin: { y: 0.6 }, colors: ["#b38f45", "#e6cd8f", "#4b5a24", "#3c481b", "#f7f1e3"] });
      }
    } catch {
      setError("حصلت مشكلة ومقدرناش نبعت ردّك. جرّب تاني.");
    } finally {
      setSending(false);
    }
  };

  const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.45 } };

  return (
    <div className="absolute inset-0 overflow-hidden bg-linen text-olive-dark">
      {/* الحمامتين فوق على اليمين (بعيد عن الكلام) */}
      <motion.div
        className="pointer-events-none absolute right-[2%] top-[1.5%] w-[40%]"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <Image
          src="/images/doves-rings.webp"
          alt="حمامتين بيض طايرين وشايلين شريطة فيها دبلتين دهب"
          width={900}
          height={600}
          sizes="(max-width: 640px) 40vw, 225px"
          className="h-auto w-full"
        />
      </motion.div>
      {/* العريس والعروسة تحت على الشمال، من غير الخلفية البيضا */}
      <div className="pointer-events-none absolute bottom-0 left-0 aspect-[800/777] w-[46%]">
        <Image
          src="/images/couple-watercolor.webp"
          alt="رسمة بالألوان المائية: عريس وعروسة ضهرهم لينا وحواليهم ورق شجر أخضر وورد"
          fill
          sizes="(max-width: 640px) 46vw, 260px"
          className="object-contain object-bottom"
        />
      </div>

      {/* الكلام والحقول في نص الصفحة، بين الحمامتين اللي فوق والعرسان اللي تحت */}
      <div className="absolute inset-x-[9%] top-[17%] bottom-[25%]">
        <AnimatePresence mode="wait">
          {/* ===== الختم ===== */}
          {view === "seal" && (
            <motion.div key="seal" {...fade} className="flex h-full flex-col items-center justify-between text-center">
              <div className="flex flex-col items-center gap-1">
                <h2 className="font-display text-[clamp(2rem,9vw,2.7rem)] leading-tight">أكّد حضورك</h2>
                <p className="max-w-[92%] font-quran text-lg leading-relaxed [text-wrap:balance]">
                  علشان نجهّز لاحتفال مليان فرحة، يسعدنا تأكيد حضوركم.
                </p>
              </div>

              <div className="flex flex-col items-center">
                <motion.button
                  type="button"
                  onClick={() => setView("form")}
                  aria-label="افتح استمارة تأكيد الحضور"
                  className="relative h-[clamp(84px,24vw,120px)] w-[clamp(84px,24vw,120px)] rounded-full drop-shadow-[0_8px_10px_rgba(39,48,15,0.35)]"
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  whileTap={{ scale: 0.94 }}
                >
                  <WaxSeal />
                </motion.button>
                <motion.svg
                  viewBox="0 0 24 12"
                  className="mt-3 h-3 w-6"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                  aria-hidden
                >
                  <path d="M2 10 L12 2 L22 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </motion.svg>
                <span className="mt-1 whitespace-nowrap font-quran text-lg">اضغط للفتح</span>
              </div>

              <div className="flex flex-col items-center">
                <p className="font-display text-[clamp(1.6rem,7vw,2.1rem)]">نتمنى نشوفكم هناك!</p>
                <p className="font-quran text-xl">
                  {EVENT.groom} & {EVENT.bride}
                </p>
                <button
                  type="button"
                  onClick={() => setView("wall")}
                  className="mt-1 h-11 px-3 font-quran text-lg underline decoration-olive-dark/40 underline-offset-4"
                >
                  اقرأ التهاني{state === "ready" && wishes.length > 0 ? ` (${wishes.length})` : ""}
                </button>
              </div>
            </motion.div>
          )}

          {/* ===== الاستمارة: بتتفتح زي الجواب ===== */}
          {view === "form" && (
            <motion.form
              key="form"
              onSubmit={submit}
              className="flex h-full flex-col justify-center gap-[2%]"
              style={{ transformOrigin: "top center", transformPerspective: 900 }}
              initial={{ opacity: 0, rotateX: -60, y: -10 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="text-center font-display text-[clamp(1.6rem,7vw,2.1rem)] leading-tight">أكّد حضورك</h2>

              <label htmlFor="rsvp-name" className="sr-only">
                اسمك
              </label>
              <input
                id="rsvp-name"
                className={`${FIELD} h-12 shrink-0`}
                placeholder="اسمك"
                value={name}
                maxLength={60}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />

              <fieldset className="shrink-0">
                <legend className="mb-1.5 text-center font-quran text-lg">هتشرّفنا بالحضور؟</legend>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { v: true, t: "يسعدني الحضور" },
                    { v: false, t: "أعتذر عن الحضور" },
                  ].map((o) => {
                    const on = attending === o.v;
                    return (
                      <label
                        key={o.t}
                        className={`flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full border font-quran text-base transition ${SHADOW} has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-olive-dark ${
                          on ? "border-olive-dark bg-olive-dark text-linen" : "border-olive/25 bg-[#fdf9f1] text-olive-dark"
                        }`}
                      >
                        <input type="radio" name="attending" className="sr-only" checked={on} onChange={() => setAttending(o.v)} />
                        <span
                          aria-hidden
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${on ? "border-linen" : "border-olive-dark/60"}`}
                        >
                          {on && <span className="h-2 w-2 rounded-full bg-gold" />}
                        </span>
                        {o.t}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <AnimatePresence initial={false}>
                {attending && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="shrink-0 overflow-hidden"
                  >
                    <div className="flex items-center justify-center gap-3 py-0.5" role="group" aria-labelledby="guests-label">
                      <span id="guests-label" className="font-quran text-lg">
                        عدد الحضور
                      </span>
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        disabled={guests <= 1}
                        aria-label="أقل"
                        className={`h-11 w-11 rounded-full border border-olive/30 bg-[#fdf9f1] text-xl ${SHADOW} disabled:opacity-40`}
                      >
                        −
                      </button>
                      <output aria-live="polite" className="w-8 text-center font-serif text-3xl font-semibold">
                        {guests}
                      </output>
                      <button
                        type="button"
                        onClick={() => setGuests((g) => Math.min(10, g + 1))}
                        disabled={guests >= 10}
                        aria-label="أكتر"
                        className={`h-11 w-11 rounded-full border border-olive/30 bg-[#fdf9f1] text-xl ${SHADOW} disabled:opacity-40`}
                      >
                        +
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <label htmlFor="rsvp-msg" className="sr-only">
                تهنئتك للعرسان (اختياري)
              </label>
              <div className="relative shrink-0">
                <textarea
                  id="rsvp-msg"
                  className={`${FIELD} h-16 resize-none py-2 leading-relaxed`}
                  placeholder="تهنئتك للعرسان (اختياري)"
                  value={message}
                  maxLength={MAX_WISH}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <span className="absolute bottom-1.5 left-4 text-base text-olive-dark/45" aria-live="polite">
                  {message.length}/{MAX_WISH}
                </span>
              </div>

              {error && (
                <p role="alert" className="text-center font-quran text-lg">
                  {error}
                </p>
              )}

              <div className="flex shrink-0 items-center gap-2">
                <button type="submit" disabled={!canSend} className={`${BTN} h-12 flex-1`}>
                  {sending ? "بيتبعت…" : "تأكيد"}
                </button>
                <button type="button" onClick={() => setView("seal")} className={`${BTN_OUTLINE} h-12`}>
                  رجوع
                </button>
              </div>
            </motion.form>
          )}

          {/* ===== بعد الإرسال ===== */}
          {view === "done" && (
            <motion.div key="done" {...fade} className="flex h-full flex-col items-center justify-center gap-3 text-center" role="status">
              <div className="h-24 w-24 opacity-95">
                <WaxSeal />
              </div>
              <h2 className="font-display text-[clamp(1.8rem,8vw,2.4rem)]">{attending ? "وصل ردّك، شكراً!" : "شكراً لذوقك"}</h2>
              <p className="max-w-[90%] font-quran text-xl leading-relaxed">
                {attending
                  ? `مستنيينك يا ${name.trim()}${guests > 1 ? ` إنت و${guests - 1 === 1 ? "فرد" : `${guests - 1} أفراد`} معاك` : ""} 💛`
                  : `هنفتقدك يا ${name.trim()}، ودعواتك توصلنا 💛`}
              </p>
              <button type="button" onClick={() => setView("wall")} className={`${BTN} mt-2 h-12`}>
                اقرأ التهاني
              </button>
            </motion.div>
          )}

          {/* ===== حائط التهاني ===== */}
          {view === "wall" && (
            <motion.div key="wall" {...fade} className="flex h-full flex-col gap-2">
              <h2 className="text-center font-display text-[clamp(1.8rem,8vw,2.4rem)] leading-tight">حائط التهاني</h2>
              <div
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl border border-olive/25 bg-[#fdf9f1]/90 p-2 shadow-[0_4px_12px_rgba(60,72,27,0.16)]"
                aria-live="polite"
                aria-busy={state === "loading"}
              >
                {state === "loading" && (
                  <ul className="flex flex-col gap-2" aria-label="التهاني بتحمّل">
                    {[0, 1, 2].map((i) => (
                      <li key={i} className="h-14 animate-pulse rounded-xl bg-olive-dark/10" />
                    ))}
                  </ul>
                )}
                {state === "error" && (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                    <p className="font-quran text-lg">مقدرناش نحمّل التهاني دلوقتي.</p>
                    <button type="button" onClick={reload} className={`${BTN_OUTLINE} h-11`}>
                      حاول تاني
                    </button>
                  </div>
                )}
                {state === "ready" && wishes.length === 0 && (
                  <p className="flex h-full items-center justify-center text-center font-quran text-lg text-olive-dark/80">
                    لسه مافيش تهاني. كن أول من يبارك للعرسان 💐
                  </p>
                )}
                {state === "ready" && wishes.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    <AnimatePresence initial={false}>
                      {wishes.map((w) => (
                        <motion.li
                          key={w.id}
                          layout
                          initial={{ opacity: 0, y: -10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          className="rounded-xl border-r-4 border-olive-dark/50 bg-linen/70 px-3 py-2 shadow-sm"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-quran text-lg font-bold">{w.name}</span>
                            <span className="text-base text-olive-dark/55">{timeAgo(w.created_at)}</span>
                          </div>
                          <p className="mt-0.5 font-quran text-lg leading-relaxed break-words whitespace-pre-line">{w.message}</p>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                )}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setView("form")} className={`${BTN} h-12 flex-1`}>
                  أكّد حضورك
                </button>
                <button type="button" onClick={() => setView("seal")} className={`${BTN_OUTLINE} h-12`}>
                  رجوع
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
