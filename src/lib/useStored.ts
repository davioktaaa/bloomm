import { useCallback, useMemo, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
/** Cadangan memori bila localStorage menolak menulis (penuh / diblokir). */
const memory = new Map<string, string>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function readRaw(key: string): string {
  try {
    return memory.get(key) ?? localStorage.getItem(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}

/**
 * State yang disimpan di localStorage. Hanya menulis saat ada perubahan dari pengguna,
 * sehingga data lama tidak pernah tertimpa hanya karena halaman dibuka.
 * `parse` harus stabil (fungsi level modul).
 */
export function useStored<T>(key: string, parse: (raw: string) => T) {
  const raw = useSyncExternalStore(subscribe, () => readRaw(key), () => null);
  const value = useMemo(() => parse(raw ?? ""), [raw, parse]);
  const set = useCallback(
    (fn: (previous: T) => T) => {
      const next = JSON.stringify(fn(parse(readRaw(key))));
      try {
        localStorage.setItem(key, next);
        memory.delete(key);
      } catch {
        memory.set(key, next);
        window.dispatchEvent(new CustomEvent("bloom-storage-status", { detail: { status: "error", message: "Progres belum tersimpan di browser. Ekspor backup sebelum menutup halaman." } }));
      }
      listeners.forEach((l) => l());
    },
    [key, parse],
  );
  return [value, set, raw !== null] as const;
}
