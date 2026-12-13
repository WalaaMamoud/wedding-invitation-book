"use client";

import { useEffect, useState } from "react";

export type CountdownState =
  | { phase: "before"; days: number; hours: number; minutes: number; seconds: number }
  | { phase: "today" }
  | { phase: "after" };

const CAIRO_DAY = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

export function computeCountdown(startISO: string, now = new Date()): CountdownState {
  const start = new Date(startISO);
  const today = CAIRO_DAY(now);
  const eventDay = CAIRO_DAY(start);
  if (today === eventDay) return { phase: "today" };
  if (today > eventDay) return { phase: "after" };
  // قبل يوم الفرح: العد لحد ميعاد البداية
  let diff = Math.max(0, Math.floor((start.getTime() - now.getTime()) / 1000));
  const days = Math.floor(diff / 86400);
  diff -= days * 86400;
  const hours = Math.floor(diff / 3600);
  diff -= hours * 3600;
  const minutes = Math.floor(diff / 60);
  return { phase: "before", days, hours, minutes, seconds: diff - minutes * 60 };
}

export function useCountdown(startISO: string) {
  const [state, setState] = useState<CountdownState | null>(null); // null لحد الـ hydration
  useEffect(() => {
    const tick = () => setState(computeCountdown(startISO));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startISO]);
  return state;
}
