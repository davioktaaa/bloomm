"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { Button, ButtonLink, Callout, TextInput } from "./ui";

type Status = "idle" | "sending" | "sent" | "error";

export function LoginForm() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [session, setSession] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const sb = getSupabase();
    queueMicrotask(() => setConfigured(!!sb));
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session?.user.email ?? null));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s?.user.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (configured === null) return <p role="status">Memuat…</p>;

  if (!configured) {
    return (
      <div className="space-y-4">
        <Callout title="Masuk belum tersedia di instalasi ini">
          Sinkron akun belum dikonfigurasi, jadi semua datamu tersimpan di perangkat ini saja. Pemilik situs perlu mengisi variabel Supabase (lihat README).
        </Callout>
        <ButtonLink href="/home" variant="secondary">
          Lanjut sebagai tamu
        </ButtonLink>
      </div>
    );
  }

  if (session) {
    return (
      <div className="space-y-4">
        <Callout title="Kamu sudah masuk">Masuk sebagai {session}. Nyalakan sinkron di halaman Profil bila kamu mau.</Callout>
        <ButtonLink href="/profile">Ke Profil</ButtonLink>
      </div>
    );
  }

  if (status === "sent") {
    return (
      <div role="status">
        <Callout title="Cek emailmu">Kami mengirim tautan masuk ke {email}. Buka tautan itu di perangkat ini. Kalau tidak muncul, cek folder spam.</Callout>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("sending");
        const { error } = await getSupabase()!.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: `${window.location.origin}/login` },
        });
        setStatus(error ? "error" : "sent");
      }}
    >
      <TextInput label="Email" type="email" inputMode="email" autoComplete="email" value={email} onChange={setEmail} maxLength={200} />
      <p className="text-sm text-ink-soft">Kami hanya memakai emailmu untuk mengirim tautan masuk. Tidak ada kata sandi yang perlu diingat.</p>
      {status === "error" && (
        <p role="alert" className="font-bold text-blush-700">
          Tautan gagal dikirim. Periksa emailmu dan coba lagi.
        </p>
      )}
      <Button type="submit" disabled={!email.includes("@") || status === "sending"}>
        {status === "sending" ? "Mengirim…" : "Kirim tautan masuk"}
      </Button>
    </form>
  );
}
