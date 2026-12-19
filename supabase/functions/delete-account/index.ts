// Edge Function: menghapus akun Auth milik pemanggil beserta barisnya di bloom_state.
// Deploy: supabase functions deploy delete-account
// SUPABASE_URL, SUPABASE_ANON_KEY, dan SUPABASE_SERVICE_ROLE_KEY disediakan otomatis oleh Supabase.
// Kunci service role hanya ada di sisi server ini, tidak pernah dikirim ke browser.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, { error: "method_not_allowed" });

  const authorization = req.headers.get("Authorization");
  if (!authorization) return reply(401, { error: "unauthorized" });

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  // Identitas diambil dari token pemanggil, bukan dari isi permintaan.
  const asUser = createClient(url, anon, { global: { headers: { Authorization: authorization } } });
  const { data, error } = await asUser.auth.getUser();
  if (error || !data.user) return reply(401, { error: "unauthorized" });

  const admin = createClient(url, service);
  const del = await admin.from("bloom_state").delete().eq("user_id", data.user.id);
  if (del.error) return reply(500, { error: "delete_state_failed" });
  const res = await admin.auth.admin.deleteUser(data.user.id);
  if (res.error) return reply(500, { error: "delete_user_failed" });
  return reply(200, { ok: true });
});
