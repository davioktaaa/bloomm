"use client";

import { useState, type ReactNode } from "react";
import { addEntry } from "@/lib/store";
import { detectRisk } from "@/lib/safety";
import type { Entry, ToolSlug } from "@/lib/schema";
import { Button, ButtonLink, Callout } from "./ui";
import { SafetyCard } from "./SafetyCard";

export interface ToolApi {
  /** Simpan catatan. Teks bebas diperiksa aturan keselamatan sebelum hadiah apa pun. */
  submit: (type: ToolSlug, data: Entry["data"], texts?: string[]) => void;
}

type Status = "editing" | "saved" | "risk";

/** Kerangka bersama semua alat: simpan, cek keselamatan, lalu lanjut atau selesai. */
export function ToolShell({
  onDone,
  onExit,
  children,
}: {
  /** Bila ada, alat berjalan di dalam misi dan menunggu "Lanjut". */
  onDone?: () => void;
  /** Keluar dari misi tanpa menyelesaikannya (dipakai setelah kartu keselamatan). */
  onExit?: () => void;
  children: (api: ToolApi) => ReactNode;
}) {
  const [status, setStatus] = useState<Status>("editing");
  const [round, setRound] = useState(0);

  const api: ToolApi = {
    submit(type, data, texts = []) {
      addEntry(type, data);
      setStatus(texts.some(detectRisk) ? "risk" : "saved");
    },
  };

  if (status === "risk") {
    return <SafetyCard onContinue={onExit ?? (() => setStatus("saved"))} />;
  }

  if (status === "saved") {
    return (
      <div className="space-y-5">
        <Callout title="Tersimpan di perangkatmu">
          Terima kasih sudah meluangkan waktu. Catatan ini bukan penilaian, hanya bahan untuk melihat pola.
        </Callout>
        <div className="flex flex-wrap gap-3">
          {onDone ? (
            <Button onClick={onDone} icon="arrow">
              Lanjut
            </Button>
          ) : (
            <>
              <ButtonLink href="/home" variant="primary">
                Kembali ke Home
              </ButtonLink>
              <Button
                variant="secondary"
                onClick={() => {
                  setRound((r) => r + 1);
                  setStatus("editing");
                }}
              >
                Catat lagi
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return <div key={round}>{children(api)}</div>;
}
