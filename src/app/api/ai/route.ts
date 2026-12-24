import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_STATUS, DEFAULT_MODEL, modelName, topicSchema, type AiStatus } from "@/lib/ai-shared";
import { GeminiError, generateLesson, listModels, ping } from "@/lib/gemini";
import { checkTextSafety } from "@/lib/safety";

export const maxDuration = 60;

const KEY_COOKIE = "bloom_gemini_key";
const MODEL_COOKIE = "bloom_gemini_model";
const cookieOptions = { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/api/ai", maxAge: 60 * 60 * 24 * 30 } as const;
const apiKey = z.string().trim().min(20).max(256).regex(/^[\x21-\x7e]+$/);

const request = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), key: apiKey.optional(), model: modelName.optional() }),
  z.object({ action: z.literal("remove") }),
  z.object({ action: z.literal("test") }),
  z.object({ action: z.literal("lesson"), topic: topicSchema, level: z.enum(["pemula", "menengah", "lanjut"]) }),
]);

// shortcut: batas per instance server; pakai penyimpanan bersama (mis. Upstash) bila situs ramai.
const hits = new Map<string, number[]>();
function limited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > 10;
}

async function config() {
  const jar = await cookies();
  const own = jar.get(KEY_COOKIE)?.value;
  const env = process.env.GEMINI_API_KEY?.trim();
  const key = own || env || null;
  const chosen = modelName.safeParse(jar.get(MODEL_COOKIE)?.value ?? process.env.GEMINI_MODEL);
  return { key, source: own ? ("user" as const) : env ? ("server" as const) : null, model: chosen.success ? chosen.data : DEFAULT_MODEL };
}

const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
const fail = (status: AiStatus, http: number) => json({ ok: false, status, message: AI_STATUS[status] }, http);

export async function GET() {
  const { key, source, model } = await config();
  // Sengaja tidak mengembalikan kunci, hanya 4 karakter terakhir milik pengguna sendiri.
  return json({ source, model, hint: source === "user" ? `••••${key!.slice(-4)}` : null });
}

export async function POST(req: Request) {
  // Tolak permintaan lintas situs.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || new URL(origin).host !== host) return json({ ok: false, message: "Permintaan ditolak." }, 403);

  const parsed = request.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ ok: false, message: "Permintaan tidak valid." }, 400);
  const body = parsed.data;
  const jar = await cookies();

  if (body.action === "save") {
    if (body.key) jar.set(KEY_COOKIE, body.key, cookieOptions);
    if (body.model) jar.set(MODEL_COOKIE, body.model, cookieOptions);
    return json({ ok: true });
  }
  if (body.action === "remove") {
    jar.set(KEY_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    jar.set(MODEL_COOKIE, "", { ...cookieOptions, maxAge: 0 });
    return json({ ok: true });
  }

  if (limited(req)) return fail("rate_limited", 429);
  const { key, model } = await config();
  if (!key) return fail("not_configured", 409);

  try {
    if (body.action === "test") {
      const models = await listModels(key);
      try {
        await ping(key, model);
      } catch (error) {
        const status = error instanceof GeminiError ? error.status : "server_error";
        return json({ ok: false, status, message: AI_STATUS[status], models }, 502);
      }
      return json({ ok: true, status: "connected", message: AI_STATUS.connected, models });
    }
    if (checkTextSafety([body.topic]).status === "review") return json({ ok: false, risk: true, message: "Topik ini perlu perhatian khusus." }, 422);
    return json({ ok: true, lesson: await generateLesson(key, model, body.topic, body.level) });
  } catch (error) {
    // Jangan log objek error atau header: bisa memuat rahasia.
    return fail(error instanceof GeminiError ? error.status : "server_error", 502);
  }
}
