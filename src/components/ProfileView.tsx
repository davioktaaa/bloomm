"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { exportJson, importJson, setFocusArea, setSetting, useBloom, wipeLocal } from "@/lib/store";
import { FOCUS_AREAS, type FocusArea } from "@/lib/schema";
import { deleteAccount, deleteCloud, getSupabase } from "@/lib/supabase";
import { Button, ButtonLink, Callout, Chip, ChipGroup, PageTitle, Switch } from "./ui";

const AREA_LABEL: Record<FocusArea, string> = {
  digital: "Kebiasaan digital",
  fokus: "Fokus",
  tidur: "Tidur",
  belajar: "Cara belajar",
  arah: "Arah hidup",
};

export function ProfileView() {
  const { state } = useBloom();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [confirmAccount, setConfirmAccount] = useState(false);
  const [cloudWipeFailed, setCloudWipeFailed] = useState(false);
  const [msg, setMsg] = useState<{ tone: "info" | "care"; text: string } | null>(null);
  const [cloud, setCloud] = useState<{ configured: boolean; userId: string | null; email: string | null }>({
    configured: false,
    userId: null,
    email: null,
  });

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) =>
      setCloud({ configured: true, userId: data.session?.user.id ?? null, email: data.session?.user.email ?? null }),
    );
  }, []);

  const download = () => {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bloom-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5_000_000) {
      setMsg({ tone: "care", text: "Berkas terlalu besar." });
      return;
    }
    const res = importJson(await file.text());
    setMsg(res.ok ? { tone: "info", text: "Data berhasil dipulihkan." } : { tone: "care", text: res.error });
    if (fileRef.current) fileRef.current.value = "";
  };

  const finishWipe = () => {
    wipeLocal();
    // navigasi penuh: AppShell akan mengalihkan ke onboarding bila memakai router
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/");
  };

  /** Hapus data cloud dulu. Bila gagal, data lokal TIDAK dihapus dan pengguna diberi pilihan. */
  const wipe = async () => {
    if (cloud.userId) {
      const ok = await deleteCloud(cloud.userId);
      if (!ok) {
        setCloudWipeFailed(true);
        setConfirmWipe(false);
        setMsg({ tone: "care", text: "Data di cloud belum berhasil dihapus, jadi data di perangkat ini juga belum kami hapus. Periksa koneksi lalu coba lagi, atau hapus di perangkat ini saja." });
        return;
      }
    }
    finishWipe();
  };

  const removeAccount = async () => {
    const ok = await deleteAccount();
    if (!ok) {
      setConfirmAccount(false);
      setMsg({ tone: "care", text: "Akun belum berhasil dihapus. Fitur ini perlu Edge Function delete-account yang sudah dipasang pemilik situs, dan koneksi yang baik. Data cloud tetap bisa dihapus lewat tombol “Hapus data di cloud”." });
      return;
    }
    await getSupabase()?.auth.signOut();
    setCloud({ ...cloud, userId: null, email: null });
    setSetting("cloudSync", false);
    setSetting("cloudJournal", false);
    setConfirmAccount(false);
    setMsg({ tone: "info", text: "Akun dan data cloud sudah dihapus. Data di perangkat ini tetap ada sampai kamu menghapusnya." });
  };

  return (
    <>
      <PageTitle eyebrow="Profil & privasi" title="Kendali ada padamu">
        Atur pengalaman, kelola datamu, dan baca batasan aplikasi ini.
      </PageTitle>

      <div className="max-w-2xl space-y-12">
        {msg && <Callout tone={msg.tone}>{msg.text}</Callout>}

        <section aria-labelledby="pref">
          <h2 id="pref" className="text-2xl">
            Preferensi
          </h2>
          <div className="mt-3 divide-y divide-line">
            <Switch label="Animasi" hint="Matikan bila gerakan terasa mengganggu. Pengaturan perangkatmu juga dihormati." checked={state.settings.animations} onChange={(v) => setSetting("animations", v)} />
            <Switch label="Gamifikasi" hint="XP, level, dan dunia yang tumbuh. Misi tetap bisa dipakai tanpanya." checked={state.settings.gamification} onChange={(v) => setSetting("gamification", v)} />
          </div>
          <div className="mt-6">
            <ChipGroup label="Fokus utamamu" hint="Dipakai hanya untuk memilih misi yang disarankan.">
              {FOCUS_AREAS.map((a) => (
                <Chip key={a} selected={state.profile.focusArea === a} onClick={() => setFocusArea(state.profile.focusArea === a ? null : a)}>
                  {AREA_LABEL[a]}
                </Chip>
              ))}
            </ChipGroup>
          </div>
        </section>

        <section aria-labelledby="akun">
          <h2 id="akun" className="text-2xl">
            Akun dan sinkron
          </h2>
          {!cloud.configured ? (
            <p className="mt-2 text-ink-soft">Kamu memakai mode tamu: semua datamu hanya ada di perangkat ini. Sinkron antar perangkat belum diaktifkan pada instalasi ini.</p>
          ) : !cloud.userId ? (
            <div className="mt-2 space-y-3">
              <p className="text-ink-soft">Masuk hanya perlu kalau kamu mau menyimpan progres di beberapa perangkat. Tidak ada yang dikirim sebelum kamu menyalakannya di sini.</p>
              <ButtonLink href="/login" variant="secondary">
                Masuk dengan email
              </ButtonLink>
            </div>
          ) : (
            <div className="mt-2">
              <p className="text-ink-soft">Masuk sebagai {cloud.email}.</p>
              <div className="divide-y divide-line">
                <Switch label="Simpan progres di cloud" hint="Misi selesai, pengaturan, dan pilihanmu. Catatan jurnal tidak ikut." checked={state.settings.cloudSync} onChange={(v) => setSetting("cloudSync", v)} />
                <Switch label="Sertakan catatan jurnal" hint="Isi catatanmu ikut tersimpan di server. Data dienkripsi oleh penyedia basis data saat dikirim dan saat disimpan, tetapi bukan enkripsi ujung ke ujung. Nyalakan hanya bila kamu nyaman." checked={state.settings.cloudJournal} disabled={!state.settings.cloudSync} onChange={(v) => setSetting("cloudJournal", v)} />
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={async () => {
                    const ok = await deleteCloud(cloud.userId!);
                    setMsg({ tone: ok ? "info" : "care", text: ok ? "Data di cloud dihapus." : "Gagal menghapus data di cloud. Coba lagi nanti." });
                  }}
                >
                  Hapus data di cloud
                </Button>
                <Button
                  variant="quiet"
                  onClick={async () => {
                    await getSupabase()?.auth.signOut();
                    setCloud({ ...cloud, userId: null, email: null });
                  }}
                >
                  Keluar
                </Button>
              </div>
              <div className="mt-6 rounded-2xl border-2 border-blush-300 bg-blush-100 p-5">
                <h3 className="text-lg">Hapus akun</h3>
                <p className="mt-1 text-ink-soft">Menghapus akun emailmu dan semua data di cloud. Data di perangkat ini tidak ikut terhapus. Tindakan ini tidak bisa dibatalkan.</p>
                {!confirmAccount ? (
                  <Button variant="secondary" icon="trash" className="mt-3" onClick={() => setConfirmAccount(true)}>
                    Hapus akun
                  </Button>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-3" role="alertdialog" aria-label="Konfirmasi hapus akun">
                    <span className="font-bold">Yakin?</span>
                    <Button onClick={removeAccount} icon="trash" className="!bg-blush-700 hover:!bg-blush-700">
                      Ya, hapus akunku
                    </Button>
                    <Button variant="secondary" onClick={() => setConfirmAccount(false)}>
                      Batal
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        <section aria-labelledby="data">
          <h2 id="data" className="text-2xl">
            Datamu
          </h2>
          <p className="mt-2 text-ink-soft">
            Saat ini tersimpan {state.completions.length} misi selesai dan {state.entries.length} catatan di perangkat ini.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="secondary" icon="download" onClick={download}>
              Ekspor (JSON)
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              Pulihkan dari berkas
            </Button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Pilih berkas data untuk dipulihkan" onChange={(e) => onImport(e.target.files?.[0])} />
          </div>

          <div className="mt-8 rounded-2xl border-2 border-blush-300 bg-blush-100 p-5">
            <h3 className="text-lg">Hapus semua data</h3>
            <p className="mt-1 text-ink-soft">Menghapus misi, catatan, dan pengaturan di perangkat ini{cloud.userId ? " serta data di cloud. Akun emailmu tidak ikut terhapus; gunakan “Hapus akun” di bagian Akun dan sinkron" : ""}. Tindakan ini tidak bisa dibatalkan.</p>
            {cloudWipeFailed && (
              <Button variant="secondary" icon="trash" className="mt-3" onClick={finishWipe}>
                Hapus di perangkat ini saja
              </Button>
            )}
            {!confirmWipe ? (
              <Button variant="secondary" icon="trash" className="mt-3" onClick={() => setConfirmWipe(true)}>
                Hapus semua data
              </Button>
            ) : (
              <div className="mt-3 flex flex-wrap items-center gap-3" role="alertdialog" aria-label="Konfirmasi hapus data">
                <span className="font-bold">Yakin?</span>
                <Button onClick={wipe} icon="trash" className="!bg-blush-700 hover:!bg-blush-700">
                  Ya, hapus semuanya
                </Button>
                <Button variant="secondary" onClick={() => setConfirmWipe(false)}>
                  Batal
                </Button>
              </div>
            )}
          </div>
        </section>

        <p className="text-ink-soft">
          Baca juga{" "}
          <Link href="/privacy" className="font-bold text-moss-800 underline underline-offset-2">
            Privasi & Keselamatan
          </Link>{" "}
          untuk batasan aplikasi dan jalur bantuan.
        </p>
      </div>
    </>
  );
}
