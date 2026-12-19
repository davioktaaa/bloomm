import type { BloomProgress, BloomState, Entry } from "./schema";

export interface CloudRow {
  progress: BloomProgress;
  journal: Entry[] | null;
}

/**
 * Last-write-wins berdasarkan updatedAt (ISO). Mengembalikan state baru bila
 * data cloud lebih baru, atau null bila data lokal sudah paling baru.
 * Jurnal hanya diambil dari cloud bila pengguna mengaktifkan sinkron jurnal.
 */
export function mergeCloud(local: BloomState, cloud: CloudRow): BloomState | null {
  if (cloud.progress.updatedAt <= local.updatedAt) return null;
  const useCloudJournal = cloud.progress.settings.cloudJournal && cloud.journal !== null;
  return { ...cloud.progress, entries: useCloudJournal ? (cloud.journal as Entry[]) : local.entries };
}
