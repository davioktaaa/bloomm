import { z } from "zod";

export const TOOL_SLUGS = [
  "habit-checkin",
  "trigger-journal",
  "urge-pause",
  "boundaries",
  "weekly-reflection",
  "activity-deck",
  "focus-check",
  "task-breakdown",
  "focus-timer",
  "intention",
  "distraction-journal",
  "focus-review",
  "env-builder",
] as const;
export type ToolSlug = (typeof TOOL_SLUGS)[number];

export const FOCUS_AREAS = ["digital", "fokus", "tidur", "belajar", "arah"] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

const text = z.string().max(4000);
const entryValue = z.union([text, z.number(), z.boolean(), z.array(text).max(50), z.null()]);

export const entrySchema = z.object({
  id: z.string().max(80),
  type: z.enum(TOOL_SLUGS),
  at: z.string().max(40),
  data: z.record(z.string().max(60), entryValue),
});
export type Entry = z.infer<typeof entrySchema>;

export const stateSchema = z.object({
  v: z.literal(1),
  updatedAt: z.string().max(40),
  profile: z.object({
    onboarded: z.boolean(),
    focusArea: z.enum(FOCUS_AREAS).nullable(),
    followUp: z.string().max(80).nullable(),
  }),
  settings: z.object({
    animations: z.boolean(),
    gamification: z.boolean(),
    cloudSync: z.boolean(),
    cloudJournal: z.boolean(),
  }),
  completions: z
    .array(
      z.object({
        id: z.string().max(40),
        at: z.string().max(40),
        rating: z.number().int().min(1).max(5).nullable(),
      }),
    )
    .max(5000),
  skips: z.array(z.object({ id: z.string().max(40), at: z.string().max(40) })).max(5000),
  entries: z.array(entrySchema).max(5000),
});
export type BloomState = z.infer<typeof stateSchema>;

/** Bagian state tanpa jurnal: dipakai untuk sinkron cloud terpisah. */
export const progressSchema = stateSchema.omit({ entries: true });
export type BloomProgress = z.infer<typeof progressSchema>;
