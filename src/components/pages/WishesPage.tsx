"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { MAX_WISH, useWishes } from "@/hooks/useWishes";

const timeAgo = (iso: string) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat("ar-EG", { numeric: "auto" });
  if (s < 60) return "دلوقتي";
  if (s < 3600) return rtf.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return rtf.format(-Math.floor(s / 3600), "hour");
  return rtf.format(-Math.floor(s / 86400), "day");
};

export default function WishesPage({ near }: { near: boolean }) {
  // نبدأ التحميل والاشتراك أول ما الضيف يقرّب، ونفضل مشتركين بعدها
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (near) setEnabled(true);
  }, [near]);
  const { wishes, state, reload, add } = useWishes(enabled);

  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim() || sending) return;
    setSending(true);
    setFeedback(null);
    try {
      await add(name, message);
      setMessage("");
      setFeedback({ kind: "ok", text: "وصلت تهنئتك، شكراً ليك 💛" });
    } catch {
      setFeedback({ kind: "err", text: "حصلت مشكلة ومقدرناش نبعت التهنئة. جرّب تاني." });
    } finally {
      setSending(false);
    }
  };

  const field =
    "w-full rounded-xl border border-gold/50 bg-white/85 px-3 text-base text-ink placeholder:text-ink/45 focus:border-olive focus:outline-none";

  return (
    <div className="absolute inset-0 bg-cream">
      <Image
        src="/images/venue.webp"
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, 560px"
        className="-scale-x-100 object-cover"
      />
      <div className="absolute inset-x-[9%] top-[8%] bottom-[7%] flex flex-col gap-2">
        <h2 className="text-center font-display text-[clamp(1.8rem,8vw,2.4rem)] leading-tight text-olive-dark">حائط التهاني</h2>

        <form onSubmit={submit} className="flex flex-col gap-2" data-no-flip>
          <label className="sr-only" htmlFor="wish-name">اسمك</label>
          <input
            id="wish-name"
            className={`${field} h-11`}
            placeholder="اسمك"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
          <label className="sr-only" htmlFor="wish-msg">التهنئة</label>
          <div className="relative">
            <textarea
              id="wish-msg"
              className={`${field} h-20 resize-none py-2`}
              placeholder="اكتب تهنئتك للعرسان…"
              value={message}
              maxLength={MAX_WISH}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <span className="absolute bottom-1.5 left-3 text-sm text-ink/55" aria-live="polite">
              {message.length}/{MAX_WISH}
            </span>
          </div>
          <button
            type="submit"
            disabled={sending || !name.trim() || !message.trim()}
            className="h-11 rounded-full bg-olive-dark text-base font-medium text-cream shadow-md transition active:scale-95 disabled:opacity-50"
          >
            {sending ? "بيتبعت…" : "ابعت التهنئة"}
          </button>
          <AnimatePresence>
            {feedback && (
              <motion.p
                role="status"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`text-center text-sm ${feedback.kind === "ok" ? "text-olive" : "text-red-800"}`}
              >
                {feedback.text}
              </motion.p>
            )}
          </AnimatePresence>
        </form>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-gold/30 bg-white/55 p-2 backdrop-blur-[2px]"
          aria-live="polite"
          aria-busy={state === "loading"}
        >
          {state === "loading" && (
            <ul className="flex flex-col gap-2" aria-label="التهاني بتحمّل">
              {[0, 1, 2].map((i) => (
                <li key={i} className="h-14 animate-pulse rounded-lg bg-beige/60" />
              ))}
            </ul>
          )}
          {state === "error" && (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
              <p className="text-base text-ink/80">مقدرناش نحمّل التهاني دلوقتي.</p>
              <button type="button" onClick={reload} className="h-11 rounded-full border border-olive px-5 text-base text-olive-dark">
                حاول تاني
              </button>
            </div>
          )}
          {state === "ready" && wishes.length === 0 && (
            <p className="flex h-full items-center justify-center text-center text-base text-ink/75">كن أول من يبارك للعرسان 💐</p>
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
                    className="rounded-lg border-r-4 border-gold/70 bg-cream/90 px-3 py-2 shadow-sm"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-bold text-olive-dark">{w.name}</span>
                      <span className="text-sm text-ink/55">{timeAgo(w.created_at)}</span>
                    </div>
                    <p className="mt-0.5 text-base leading-relaxed break-words whitespace-pre-line text-ink">{w.message}</p>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
