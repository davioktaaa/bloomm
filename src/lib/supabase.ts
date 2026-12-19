import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { entrySchema, progressSchema, type BloomState } from "./schema";
import type { CloudRow } from "./merge";

let client: SupabaseClient | null | undefined;

/** null bila env Supabase belum diisi: aplikasi tetap jalan dalam mode tamu. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && key ? createClient(url, key) : null;
  return client;
}

const TABLE = "bloom_state";

export async function pullCloud(userId: string): Promise<CloudRow | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb
    .from(TABLE)
    .select("progress,journal")
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data) return null;
  const progress = progressSchema.safeParse(data.progress);
  if (!progress.success) return null;
  const journal = z.array(entrySchema).safeParse(data.journal);
  return { progress: progress.data, journal: journal.success ? journal.data : null };
}

export async function pushCloud(userId: string, state: BloomState): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { entries, ...progress } = state;
  const { error } = await sb.from(TABLE).upsert({
    user_id: userId,
    progress,
    journal: state.settings.cloudJournal ? entries : null,
    updated_at: new Date().toISOString(),
  });
  return !error;
}

export async function deleteCloud(userId: string): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { error } = await sb.from(TABLE).delete().eq("user_id", userId);
  return !error;
}

/** Hapus akun Auth lewat Edge Function `delete-account` (butuh service role di sisi server). */
export async function deleteAccount(): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  const { error } = await sb.functions.invoke("delete-account", { method: "POST" });
  return !error;
}
