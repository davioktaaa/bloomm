import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { entrySchema, progressSchema, type BloomState } from "./schema";
import type { CloudRow } from "./merge";

let client: SupabaseClient | null | undefined;
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return (client = null);
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") return (client = null);
    // Only the publishable/anon key belongs in a browser bundle. Never add a service-role key here.
    client = createClient(parsed.origin, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  } catch {
    client = null;
  }
  return client;
}
const TABLE = "bloom_state";
export type PullResult = { status: "empty" } | { status: "data"; row: CloudRow } | { status: "error"; message: string };

/** Empty row dibedakan tegas dari error jaringan/permission/validasi. */
export async function pullCloud(userId: string): Promise<PullResult> {
  const sb = getSupabase();
  if (!sb) return { status: "error", message: "Supabase belum dikonfigurasi." };
  try {
    const { data, error } = await sb.from(TABLE).select("progress,journal,updated_at").eq("user_id", userId).maybeSingle();
    if (error) return { status: "error", message: error.message };
    if (!data) return { status: "empty" };
    const progress = progressSchema.safeParse(data.progress);
    if (!progress.success || typeof data.updated_at !== "string") return { status: "error", message: "Format data cloud tidak valid." };
    const journal = data.journal === null ? null : z.array(entrySchema).safeParse(data.journal);
    if (journal !== null && !journal.success) return { status: "error", message: "Format jurnal cloud tidak valid." };
    return { status: "data", row: { progress: progress.data, journal: journal === null ? null : journal.data, updatedAt: data.updated_at } };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Koneksi cloud gagal." };
  }
}

/**
 * Compare-and-swap menggunakan updated_at yang terakhir dibaca. Jika ada
 * perangkat lain menulis lebih dulu, update tidak menyentuh baris dan caller
 * harus pull + merge ulang. Insert awal juga tidak memakai upsert agar tidak
 * diam-diam menimpa data yang dibuat bersamaan.
 */
export async function pushCloud(userId: string, state: BloomState, expectedUpdatedAt: string | null): Promise<string | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { entries, cards, ...progress } = state;
  void cards;
  const updatedAt = new Date().toISOString();
  // Jurnal hanya disertakan bila sakelarnya menyala. Bila mati, kolomnya tidak disentuh
  // supaya perangkat lain tidak kehilangan salinannya; penghapusan lewat clearCloudJournal.
  const payload = { progress, updated_at: updatedAt, ...(state.settings.cloudJournal ? { journal: entries } : {}) };
  try {
    if (expectedUpdatedAt === null) {
      const { error } = await sb.from(TABLE).insert({ user_id: userId, ...payload });
      return error ? null : updatedAt;
    }
    const { data, error } = await sb.from(TABLE).update(payload).eq("user_id", userId).eq("updated_at", expectedUpdatedAt).select("updated_at").maybeSingle();
    return !error && data?.updated_at ? data.updated_at : null;
  } catch {
    return null;
  }
}

export async function clearCloudJournal(userId: string): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  try {
    const { error } = await sb.from(TABLE).update({ journal: null }).eq("user_id", userId);
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCloud(userId: string): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;
  try {
    const { error } = await sb.from(TABLE).delete().eq("user_id", userId);
    return !error;
  } catch {
    return false;
  }
}
