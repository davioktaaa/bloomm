import type { BloomProgress, BloomState, Entry } from "./schema";

export interface CloudRow {
  progress: BloomProgress;
  journal: Entry[] | null;
  updatedAt: string;
}

function byId<T extends { id: string; at?: string; updatedAt?: string }>(...groups: T[][]): T[] {
  const map = new Map<string, T>();
  for (const group of groups) for (const item of group) {
    const current = map.get(item.id);
    const currentTime = current?.updatedAt ?? current?.at ?? "";
    const itemTime = item.updatedAt ?? item.at ?? "";
    // Resolve duplicate IDs by timestamp, not by whichever device is iterated last.
    if (!current || itemTime >= currentTime) map.set(item.id, item);
  }
  return [...map.values()];
}
function byEvent<T extends { id: string; at: string }>(...groups: T[][]): T[] {
  const map = new Map<string, T>();
  for (const group of groups) for (const item of group) map.set(`${item.id}@${item.at}`, item);
  return [...map.values()];
}

/**
 * Merge aman: catatan dan event progres digabung berdasarkan ID agar perubahan
 * independen dari dua perangkat tidak saling menghapus. Preferensi/profile
 * mengikuti snapshot dengan updatedAt lebih baru. Kartu belajar tetap lokal.
 */
export function mergeCloud(local: BloomState, cloud: CloudRow): BloomState {
  const cloudIsNewer = cloud.progress.updatedAt > local.updatedAt;
  // Persetujuan sinkron berlaku per perangkat: tidak boleh ikut menyala dari cloud.
  const { cloudSync, cloudJournal } = local.settings;
  const base = cloudIsNewer ? cloud.progress : local;
  const preferred = { ...base, settings: { ...base.settings, cloudSync, cloudJournal } };
  // Ikuti setelan yang akan berlaku setelah merge: bila jurnal akan dikirim lagi ke cloud,
  // isi cloud harus digabung dulu supaya tidak tertimpa oleh daftar lokal saja.
  const entries = preferred.settings.cloudJournal && cloud.journal ? byId(local.entries, cloud.journal).sort((a, b) => a.at.localeCompare(b.at)) : local.entries;
  const completions = byEvent(local.completions, cloud.progress.completions).sort((a, b) => a.at.localeCompare(b.at)).slice(-5000);
  const questProgress = new Map(local.questProgress.map((item) => [item.id, item]));
  for (const item of cloud.progress.questProgress) {
    const current = questProgress.get(item.id);
    if (!current || item.updatedAt > current.updatedAt) questProgress.set(item.id, item);
  }
  // A completed quest clears its in-progress checklist on either device. Treat
  // the completion timestamp as a tombstone so an old checklist cannot return.
  for (const [id, item] of questProgress) {
    if (completions.some((completion) => completion.id === id && completion.at >= item.updatedAt)) questProgress.delete(id);
  }
  return {
    ...preferred,
    completions,
    skips: byEvent(local.skips, cloud.progress.skips).sort((a, b) => a.at.localeCompare(b.at)).slice(-5000),
    questProgress: [...questProgress.values()].sort((a, b) => a.updatedAt.localeCompare(b.updatedAt)).slice(-200),
    entries: entries.slice(-5000),
    cards: local.cards,
    updatedAt: local.updatedAt > cloud.progress.updatedAt ? local.updatedAt : cloud.progress.updatedAt,
  };
}
