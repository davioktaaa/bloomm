"use client";

import type { ReactNode } from "react";
import { ToolShell, type ToolApi } from "../ToolShell";

export interface ToolProps {
  onDone?: () => void;
  onExit?: () => void;
}

export const toggle = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

/**
 * Bungkus form alat dengan ToolShell. State form hidup di dalam Form,
 * jadi "Catat lagi" me-reset isian secara otomatis.
 */
export function defineTool(Form: (p: { api: ToolApi }) => ReactNode) {
  return function Tool({ onDone, onExit }: ToolProps) {
    return <ToolShell onDone={onDone} onExit={onExit}>{(api) => <Form api={api} />}</ToolShell>;
  };
}
