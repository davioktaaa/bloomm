"use client";

import { useEffect, useRef, useState } from "react";
import { SYNC_OWNER_KEY, getState, replaceState, setSetting, useBloom } from "@/lib/store";
import { getSupabase, pullCloud, pushCloud } from "@/lib/supabase";
import { mergeCloud } from "@/lib/merge";

function isOtherOwner(userId: string): boolean {
  try {
    const owner = localStorage.getItem(SYNC_OWNER_KEY);
    return !!owner && owner !== userId;
  } catch {
    return false;
  }
}
function rememberOwner(userId: string) {
  try { localStorage.setItem(SYNC_OWNER_KEY, userId); } catch { /* penyimpanan diblokir */ }
}

/** Sync hanya berjalan setelah login dan persetujuan eksplisit pengguna. */
export function SyncProvider() {
  const { state, ready } = useBloom();
  const [userId, setUserId] = useState<string | null>(null);
  /** Kunci "akun:jurnal" dari pull terakhir. */
  const [pulledKey, setPulledKey] = useState<string | null>(null);
  const [cloudVersion, setCloudVersion] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [syncError, setSyncError] = useState<string | null>(null);
  const lastPushed = useRef("");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data, error }) => { if (!error) setUserId(data.session?.user.id ?? null); });
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      setPulledKey(null);
      setCloudVersion(null);
      lastPushed.current = "";
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Akun berganti di perangkat yang sama: matikan sinkron agar data akun lama tidak terunggah.
  const cloudSync = state.settings.cloudSync;
  const foreign = ready && !!userId && isOtherOwner(userId);
  useEffect(() => {
    if (!foreign) return;
    setSetting("cloudSync", false);
    setSetting("cloudJournal", false);
    rememberOwner(userId!);
    window.dispatchEvent(new CustomEvent("bloom-sync-status", { detail: { status: "error", message: "Akun berbeda dari sebelumnya, jadi sinkron dimatikan. Data di perangkat ini akan ikut tersalin bila kamu menyalakannya." } }));
  }, [foreign, userId]);

  const enabled = ready && !!userId && cloudSync && !foreign;
  // Menyalakan jurnal mewajibkan pull + merge ulang, supaya jurnal cloud tidak tertimpa daftar lokal.
  const syncKey = `${userId}:${state.settings.cloudJournal}`;
  const pulled = pulledKey === syncKey;
  useEffect(() => {
    if (enabled) rememberOwner(userId!);
  }, [enabled, userId]);
  useEffect(() => {
    if (!enabled || pulled || !userId) return;
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const timer = setTimeout(async () => {
      const result = await pullCloud(userId);
      if (cancelled) return;
      if (result.status === "error") {
        setSyncError(result.message);
        window.dispatchEvent(new CustomEvent("bloom-sync-status", { detail: { status: "error", message: result.message } }));
        const backoff = Math.min(30_000, 1000 * 2 ** Math.min(retry, 5));
        retryTimer = setTimeout(() => { if (!cancelled) setRetry((n) => n + 1); }, backoff);
        return; // retry is read-only; never push after failed pull
      }
      setSyncError(null);
      window.dispatchEvent(new CustomEvent("bloom-sync-status", { detail: { status: "ok", message: "Data cloud berhasil dibaca." } }));
      if (result.status === "empty") {
        setCloudVersion(null);
        setPulledKey(syncKey); // local snapshot may now be inserted as first row
        return;
      }
      setCloudVersion(result.row.updatedAt);
      const merged = mergeCloud(getState(), result.row);
      replaceState(merged);
      lastPushed.current = ""; // merged snapshot needs CAS write to cloud
      setPulledKey(syncKey);
    }, retry ? Math.min(30_000, 1800 * 2 ** Math.min(retry - 1, 5)) : 0);
    return () => { cancelled = true; clearTimeout(timer); if (retryTimer) clearTimeout(retryTimer); };
  }, [enabled, pulled, syncKey, userId, retry]);

  useEffect(() => {
    if (!enabled || !pulled || !userId || state.updatedAt === lastPushed.current) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const snapshot = getState();
      const ok = await pushCloud(userId, snapshot, cloudVersion);
      if (cancelled) return;
      if (ok) {
        setCloudVersion(ok);
        lastPushed.current = snapshot.updatedAt;
        setSyncError(null);
        setRetry(0);
        window.dispatchEvent(new CustomEvent("bloom-sync-status", { detail: { status: "ok", message: "Progres berhasil disinkronkan." } }));
      } else {
        const message = "Sinkronisasi belum berhasil. Data lokal tetap aman; membaca ulang perubahan cloud.";
        setSyncError(message);
        window.dispatchEvent(new CustomEvent("bloom-sync-status", { detail: { status: "error", message } }));
        setPulledKey(null);
        setRetry((n) => n + 1);
      }
    }, 1200);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [enabled, pulled, userId, state.updatedAt, cloudVersion]);

  void syncError; // Status ditampilkan di Profil melalui state aplikasi; tidak mengganggu UI global.
  return null;
}
