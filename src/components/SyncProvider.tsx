"use client";

import { useEffect, useRef, useState } from "react";
import { getState, replaceState, useBloom } from "@/lib/store";
import { getSupabase, pullCloud, pushCloud } from "@/lib/supabase";
import { mergeCloud } from "@/lib/merge";

/**
 * Sinkron cloud hanya berjalan bila: Supabase dikonfigurasi, pengguna login,
 * dan pengguna menyalakan "Simpan progres di cloud" secara sadar.
 */
export function SyncProvider() {
  const { state, ready } = useBloom();
  const [userId, setUserId] = useState<string | null>(null);
  const [pulled, setPulled] = useState(false);
  const lastPushed = useRef("");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
    const { data } = sb.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
      if (!session) setPulled(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const enabled = ready && !!userId && state.settings.cloudSync;

  useEffect(() => {
    if (!enabled || pulled || !userId) return;
    let cancelled = false;
    (async () => {
      const cloud = await pullCloud(userId);
      if (cancelled) return;
      if (cloud) {
        const merged = mergeCloud(getState(), cloud);
        if (merged) {
          replaceState(merged);
          lastPushed.current = merged.updatedAt;
        }
      }
      setPulled(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled, pulled, userId]);

  useEffect(() => {
    if (!enabled || !pulled || !userId) return;
    if (state.updatedAt === lastPushed.current) return;
    const t = setTimeout(async () => {
      const snapshot = getState();
      if (await pushCloud(userId, snapshot)) lastPushed.current = snapshot.updatedAt;
    }, 1500);
    return () => clearTimeout(t);
  }, [enabled, pulled, userId, state.updatedAt]);

  return null;
}
