"use client";

import { useState } from "react";
import { Button, Callout, Chip, ChipGroup, TextArea, TextInput } from "../ui";
import type { Entry, ToolSlug } from "@/lib/schema";
import { defineTool, toggle } from "./helpers";

type Base = { key: string; label: string; hint?: string; required?: boolean };
export type Field = Base &
  (
    | { kind: "chips"; options: string[] }
    | { kind: "scale"; labels: string[] }
    | { kind: "multi"; options: string[]; max?: number }
    | { kind: "text"; placeholder?: string; maxLength?: number }
    | { kind: "area"; placeholder?: string; maxLength?: number }
    | { kind: "time" }
    | { kind: "date" }
  );

type Value = string | number | string[] | null;

const initial = (f: Field): Value => (f.kind === "chips" || f.kind === "scale" ? null : f.kind === "multi" ? [] : "");

const filled = (f: Field, v: Value) =>
  Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim().length > 0 : v !== null;

/**
 * Alat berbentuk form: daftar isian deklaratif. Teks bebas (text/area) otomatis
 * diperiksa aturan keselamatan lewat api.submit sebelum hadiah apa pun.
 */
export function formTool(cfg: {
  slug: ToolSlug;
  fields: Field[];
  submitLabel?: string;
  intro?: string;
  note?: string;
  /** Teks kehati-hatian lembut di bawah form. */
  care?: string;
}) {
  return defineTool(function FormTool({ api }) {
    const [vals, setVals] = useState<Record<string, Value>>(() =>
      Object.fromEntries(cfg.fields.map((f) => [f.key, initial(f)])),
    );
    const set = (k: string, v: Value) => setVals((p) => ({ ...p, [k]: v }));
    const missing = cfg.fields.some((f) => f.required && !filled(f, vals[f.key]));
    const anything = cfg.fields.some((f) => filled(f, vals[f.key]));

    return (
      <form
        className="space-y-7"
        onSubmit={(e) => {
          e.preventDefault();
          const texts = cfg.fields
            .filter((f) => f.kind === "text" || f.kind === "area")
            .map((f) => vals[f.key])
            .filter((v): v is string => typeof v === "string");
          api.submit(cfg.slug, vals as Entry["data"], texts);
        }}
      >
        {cfg.intro && <p className="text-lg">{cfg.intro}</p>}
        {cfg.fields.map((f) => {
          const v = vals[f.key];
          switch (f.kind) {
            case "chips":
              return (
                <ChipGroup key={f.key} label={f.label} hint={f.hint}>
                  {f.options.map((o) => (
                    <Chip key={o} selected={v === o} onClick={() => set(f.key, v === o ? null : o)}>
                      {o}
                    </Chip>
                  ))}
                </ChipGroup>
              );
            case "scale":
              return (
                <ChipGroup key={f.key} label={f.label} hint={f.hint}>
                  {f.labels.map((l, i) => (
                    <Chip key={l} selected={v === i + 1} onClick={() => set(f.key, v === i + 1 ? null : i + 1)}>
                      {i + 1} · {l}
                    </Chip>
                  ))}
                </ChipGroup>
              );
            case "multi": {
              const list = v as string[];
              return (
                <ChipGroup key={f.key} label={f.label} hint={f.hint ?? (f.max ? `Pilih maksimal ${f.max}.` : "Boleh lebih dari satu.")}>
                  {f.options.map((o) => (
                    <Chip
                      key={o}
                      selected={list.includes(o)}
                      disabled={!!f.max && !list.includes(o) && list.length >= f.max}
                      onClick={() => set(f.key, toggle(list, o))}
                    >
                      {o}
                    </Chip>
                  ))}
                </ChipGroup>
              );
            }
            case "text":
              return <TextInput key={f.key} label={f.label} hint={f.hint} value={v as string} onChange={(x) => set(f.key, x)} placeholder={f.placeholder} maxLength={f.maxLength ?? 160} />;
            case "area":
              return <TextArea key={f.key} label={f.label} hint={f.hint} value={v as string} onChange={(x) => set(f.key, x)} placeholder={f.placeholder} maxLength={f.maxLength ?? 1000} />;
            case "time":
              return <TextInput key={f.key} label={f.label} hint={f.hint} type="time" value={v as string} onChange={(x) => set(f.key, x)} />;
            case "date":
              return <TextInput key={f.key} label={f.label} hint={f.hint} type="date" value={v as string} onChange={(x) => set(f.key, x)} />;
          }
        })}
        {cfg.note && <p className="text-sm text-ink-soft">{cfg.note}</p>}
        {cfg.care && <Callout tone="care">{cfg.care}</Callout>}
        <Button type="submit" disabled={missing || !anything}>
          {cfg.submitLabel ?? "Simpan catatan"}
        </Button>
      </form>
    );
  });
}
