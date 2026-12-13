"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * أغنية الخلفية:
 * - تبدأ مع أول ضغطة (المتصفحات بتمنع التشغيل التلقائي)
 * - Fade in حوالي ثانيتين (بـ Web Audio لأن iOS بيتجاهل audio.volume)
 * - Loop، وتقف لما التاب يتخفى وتكمل لما يرجع
 */
export function useBackgroundAudio(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const startedRef = useRef(false);
  const mutedRef = useRef(false);
  const [available, setAvailable] = useState<boolean | null>(null); // null = لسه بنشوف
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = new Audio();
    a.loop = true;
    a.preload = "auto";
    a.src = src;
    const ok = () => setAvailable(true);
    const fail = () => setAvailable(false);
    a.addEventListener("canplaythrough", ok, { once: true });
    a.addEventListener("error", fail, { once: true });
    a.addEventListener("play", () => setPlaying(true));
    a.addEventListener("pause", () => setPlaying(false));
    audioRef.current = a;
    return () => {
      a.pause();
      a.src = "";
      ctxRef.current?.close().catch(() => {});
    };
  }, [src]);

  const fadeTo = useCallback((target: number, seconds: number) => {
    const a = audioRef.current;
    const ctx = ctxRef.current;
    const g = gainRef.current;
    if (ctx && g) {
      const now = ctx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(target, now + seconds);
    } else if (a) {
      const from = a.volume;
      const t0 = performance.now();
      const step = (t: number) => {
        const k = Math.min((t - t0) / (seconds * 1000), 1);
        a.volume = from + (target - from) * k;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }, []);

  /** لازم يتنادى من جوه event handler لضغطة حقيقية */
  const start = useCallback(() => {
    const a = audioRef.current;
    if (!a || startedRef.current || available === false) return;
    startedRef.current = true;
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC && !ctxRef.current) {
        const ctx = new AC();
        const source = ctx.createMediaElementSource(a);
        const gain = ctx.createGain();
        gain.gain.value = 0;
        source.connect(gain).connect(ctx.destination);
        ctxRef.current = ctx;
        gainRef.current = gain;
        ctx.resume().catch(() => {});
      } else {
        a.volume = 0;
      }
    } catch {
      a.volume = 0;
    }
    a.play()
      .then(() => {
        if (!mutedRef.current) fadeTo(0.85, 2);
      })
      .catch(() => {
        startedRef.current = false; // نحاول تاني في الضغطة الجاية
      });
  }, [available, fadeTo]);

  const toggleMute = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    // لو الأغنية واقفة لأي سبب، الضغطة تشغّلها
    const next = a.paused ? false : !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (next) {
      fadeTo(0, 0.4);
      setTimeout(() => mutedRef.current && a.pause(), 450);
    } else {
      if (!startedRef.current) return start();
      ctxRef.current?.resume().catch(() => {});
      a.play().then(() => fadeTo(0.85, 1.2)).catch(() => {});
    }
  }, [fadeTo, start]);

  // إيقاف عند الخروج من التاب، واستكمال عند الرجوع
  useEffect(() => {
    const onVis = () => {
      const a = audioRef.current;
      if (!a || !startedRef.current || mutedRef.current) return;
      if (document.hidden) {
        a.pause();
      } else {
        ctxRef.current?.resume().catch(() => {});
        a.play().then(() => fadeTo(0.85, 1)).catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [fadeTo]);

  return { available, muted, playing, start, toggleMute };
}
