import { z } from "zod";

export const TOOL_SLUGS = [
  "habit-checkin",
  "trigger-journal",
  "urge-pause",
  "boundaries",
  "weekly-reflection",
  "focus-check",
  "task-breakdown",
  "focus-timer",
  "intention",
  "distraction-journal",
  "focus-review",
  // Sleep Repair
  "sleep-diary",
  "caffeine-log",
  "sleep-routine",
  "mind-unload",
  "relaxation",
  "sleep-edu",
  "sleep-review",
  // Learning DNA
  "learning-check",
  "study-planner",
  "flashcard-create",
  "flashcard-review",
  "teach-mascot",
  "learning-analytics",
  // Life Compass
  "life-check",
  "values-explorer",
  "interest-strength",
  "overthinking-decoder",
  "decision-room",
  "small-wins",
  "future-self",
  "goal-map",
  "emotional-journal",
  // Mini game
  "game-tukar-cepat",
  "game-bintang-jatuh",
  "game-napas-bintang",
  "game-pasangan-kartu",
  "game-sortir-nilai",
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

export const cardSchema = z.object({
  id: z.string().max(80),
  front: z.string().max(400),
  back: z.string().max(800),
  box: z.number().int().min(1).max(5),
  due: z.string().max(40),
  misses: z.number().int().min(0).max(10000),
  createdAt: z.string().max(40),
});
export type Card = z.infer<typeof cardSchema>;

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
        rewarded: z.boolean().default(true),
      }),
    )
    .max(5000),
  skips: z.array(z.object({ id: z.string().max(40), at: z.string().max(40) })).max(5000),
  questProgress: z.array(z.object({ id: z.string().max(40), checked: z.array(z.boolean()).max(30), updatedAt: z.string().max(40) })).max(200).default([]),
  entries: z.array(entrySchema).max(5000),
  cards: z.array(cardSchema).max(2000).default([]),
});
export type BloomState = z.infer<typeof stateSchema>;

/** Bagian state tanpa jurnal dan kartu: dipakai untuk sinkron cloud terpisah. Kartu belajar hanya tersimpan lokal. */
export const progressSchema = stateSchema.omit({ entries: true, cards: true });
export type BloomProgress = z.infer<typeof progressSchema>;
