import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-5 pb-20 pt-6">
      <h1 className="text-3xl sm:text-4xl">Masuk (opsional)</h1>
      <p className="mb-8 mt-2 text-ink-soft">Akun hanya untuk menyimpan progres di beberapa perangkat. Kamu tetap bisa memakai PROJECT BLOOM sebagai tamu.</p>
      <LoginForm />
    </div>
  );
}
