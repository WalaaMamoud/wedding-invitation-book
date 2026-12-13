"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase, type Wish } from "@/lib/supabase";
import { getDeviceId } from "@/lib/device";

export type LoadState = "loading" | "ready" | "error";
export const MAX_WISH = 300;

export function useWishes(enabled: boolean) {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [state, setState] = useState<LoadState>("loading");

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return setState("error");
    setState("loading");
    const { data, error } = await sb
      .from("wishes")
      .select("id,name,message,created_at")
      .neq("message", "") // تأكيد الحضور من غير تهنئة مايظهرش على الحائط
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return setState("error");
    setWishes(data ?? []);
    setState("ready");
  }, []);

  useEffect(() => {
    if (!enabled) return;
    load();
    const sb = getSupabase();
    if (!sb) return;
    // التهاني الجديدة بتظهر لحظياً، الأحدث فوق
    const channel = sb
      .channel("wishes-feed")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "wishes" }, (payload) => {
        const w = payload.new as Wish;
        if (!w.message?.trim()) return;
        setWishes((prev) => (prev.some((p) => p.id === w.id) ? prev : [w, ...prev]));
      })
      .subscribe();
    return () => {
      sb.removeChannel(channel);
    };
  }, [enabled, load]);

  const add = useCallback(async (name: string, message: string, rsvp?: { attending: boolean; guests: number | null }) => {
    const sb = getSupabase();
    if (!sb) throw new Error("not-configured");
    const { data, error } = await sb
      .from("wishes")
      .insert({
        name: name.trim(),
        message: message.trim(),
        device_id: getDeviceId(),
        ...(rsvp && { attending: rsvp.attending, guests: rsvp.attending ? rsvp.guests : null }),
      })
      .select("id,name,message,created_at")
      .single();
    if (error) throw error;
    if (!data.message) return;
    setWishes((prev) => (prev.some((p) => p.id === data.id) ? prev : [data, ...prev]));
  }, []);

  return { wishes, state, reload: load, add };
}
