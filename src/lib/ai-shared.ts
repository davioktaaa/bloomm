import { z } from "zod";

/** Kontrak bersama browser dan server. Tidak boleh berisi rahasia. */
export const AI_STATUS = {
  connected: "Connected",
  not_configured: "Belum dikonfigurasi",
  invalid_key: "Invalid API Key",
  quota_exceeded: "Quota Exceeded",
  rate_limited: "Rate Limited",
  timeout: "Request Timeout",
  network_error: "Network Error",
  model_unavailable: "Model Unavailable",
  server_error: "Internal Server Error",
} as const;
export type AiStatus = keyof typeof AI_STATUS;

export const DEFAULT_MODEL = "gemini-3.5-flash-lite";
export const modelName = z.string().regex(/^gemini-[a-z0-9.-]{1,60}$/);
export const topicSchema = z.string().trim().min(3).max(120);

const short = z.string().trim().min(1).max(160);
const long = z.string().trim().min(1).max(600);
export const generatedSchema = z
  .object({
    title: short,
    emoji: z.string().min(1).max(8),
    hook: short,
    cards: z.array(z.object({ title: short, body: long })).min(3).max(6),
    quiz: z.array(z.object({ q: short, correct: short, wrong: z.array(short).length(2), why: long })).length(3),
  })
  .refine((l) => l.quiz.every((q) => new Set([q.correct, ...q.wrong]).size === 3), "pilihan kembar");
export type Generated = z.infer<typeof generatedSchema>;

/** Terjemahkan respons HTTP Google ke status yang dipahami pengguna. */
export function statusFromHttp(code: number, body: string): Exclude<AiStatus, "connected"> {
  if (code === 401 || code === 403 || /API_KEY_INVALID|API key not valid|API key expired/i.test(body)) return "invalid_key";
  if (code === 429) return /per ?day|PerDay|billing|plan/i.test(body) ? "quota_exceeded" : "rate_limited";
  if (code === 404 || /model.*(not found|not supported)/i.test(body)) return "model_unavailable";
  if (code === 504 || code === 408) return "timeout";
  return "server_error";
}
