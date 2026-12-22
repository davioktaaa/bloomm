"use client";

import { useEffect, useRef, useState } from "react";
import { getState, replaceState, useBloom } from "@/lib/store";
import { getSupabase, pullCloud, pushCloud } from "@/lib/supabase";
import { mergeCloud } from "@/lib/merge";

/** Sync hanya berjalan setelah login dan persetujuan eksplisit pengguna. */
export function SyncProvider() {
  const { state, ready } = useBloom();
  const [userId, setUserId] = useState<string | null>(null);
  const [pulled, setPulled] = useState(false);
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
      setPulled(false);
      setCloudVersion(null);
      lastPushed.current = "";
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const enabled = ready && !!userId && state.settings.cloudSync;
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
        setPulled(true); // local snapshot may now be inserted as first row
        return;
      }
      setCloudVersion(result.row.updatedAt);
      const merged = mergeCloud(getState(), result.row);
      replaceState(merged);
      lastPushed.current = ""; // merged snapshot needs CAS write to cloud
      setPulled(true);
    }, retry ? Math.min(30_000, 1800 * 2 ** Math.min(retry - 1, 5)) : 0);
    return () => { cancelled = true; clearTimeout(timer); if (retryTimer) clearTimeout(retryTimer); };
  }, [enabled, pulled, userId, retry]);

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
        setPulled(false);
        setRetry((n) => n + 1);
      }
    }, 1200);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [enabled, pulled, userId, state.updatedAt, cloudVersion]);

  void syncError; // Status ditampilkan di Profil melalui state aplikasi; tidak mengganggu UI global.
  return null;
}
