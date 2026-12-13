import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

/** null لو المتغيرات مش متظبطة (الواجهة بتعرض حالة خطأ مفهومة) */
export function getSupabase(): SupabaseClient | null {
  if (!url || !anon) return null;
  client ??= createClient(url, anon, { auth: { persistSession: false } });
  return client;
}

export type Wish = { id: string; name: string; message: string; created_at: string };
