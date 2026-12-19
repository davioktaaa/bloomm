// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
  usePathname: () => "/",
}));

const deleteCloud = vi.fn();
const deleteAccount = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getSupabase: () => ({
    auth: {
      getSession: async () => ({ data: { session: { user: { id: "u1", email: "a@b.c" } } } }),
      signOut: async () => ({}),
    },
  }),
  deleteCloud: (...a: unknown[]) => deleteCloud(...a),
  deleteAccount: (...a: unknown[]) => deleteAccount(...a),
}));

import { OnboardingFlow } from "./OnboardingFlow";
import { SafetyCard } from "./SafetyCard";
import { ProfileView } from "./ProfileView";
import { TOOLS } from "./tools/registry";
import { TriggerJournal, ActivityDeck } from "./tools/brain";
import { EnvBuilder } from "./tools/focus";
import { TOOL_SLUGS } from "@/lib/schema";
import { QUESTS } from "@/lib/quests";
import { finishOnboarding, getState, setSetting, wipeLocal } from "@/lib/store";

async function a11y(container: HTMLElement) {
  const res = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  return res.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
}

beforeEach(() => {
  push.mockClear();
  deleteCloud.mockReset();
  deleteAccount.mockReset();
  wipeLocal();
});

describe("registri alat", () => {
  it("setiap slug punya komponen dan setiap misi alat menunjuk alat yang ada", () => {
    for (const slug of TOOL_SLUGS) expect(TOOLS[slug], slug).toBeDefined();
    for (const q of QUESTS) if (q.tool) expect(TOOLS[q.tool]).toBeDefined();
  });
});

describe("onboarding", () => {
  it("'Lewati pengenalan' tetap melewati gerbang usia dan info privasi", async () => {
    const u = userEvent.setup();
    render(<OnboardingFlow />);
    await u.click(screen.getByRole("button", { name: "Lewati pengenalan" }));
    expect(screen.getByRole("heading", { name: "Soal datamu" })).toBeTruthy();
    const next = screen.getByRole("button", { name: /Mengerti, lanjut/ }) as HTMLButtonElement;
    expect(next.disabled).toBe(true);
    expect(getState().profile.onboarded).toBe(false);
    await u.click(screen.getByRole("checkbox", { name: /16 tahun/ }));
    expect(next.disabled).toBe(false);
  });

  it("jawaban follow-up menentukan misi pertama", async () => {
    const u = userEvent.setup();
    render(<OnboardingFlow />);
    await u.click(screen.getByRole("button", { name: /Ayo mulai/ }));
    await u.click(screen.getByRole("radio", { name: /Kebiasaan digital/ }));
    await u.click(screen.getByRole("button", { name: /Lanjut/ }));
    await u.click(screen.getByRole("button", { name: "Saat stres atau cemas" }));
    await u.click(screen.getByRole("button", { name: /Lanjut/ }));
    await u.click(screen.getByRole("checkbox", { name: /16 tahun/ }));
    await u.click(screen.getByRole("button", { name: /Mengerti, lanjut/ }));
    expect(screen.getByRole("heading", { name: "Jeda 60 detik" })).toBeTruthy();
    await u.click(screen.getByRole("button", { name: /Coba sekarang/ }));
    expect(push).toHaveBeenCalledWith("/quests/b-urge");
    expect(getState().profile.followUp).toBe("Saat stres atau cemas");
  });

  it("penghitung langkah benar untuk dunia yang belum dibuka", async () => {
    const u = userEvent.setup();
    render(<OnboardingFlow />);
    await u.click(screen.getByRole("button", { name: /Ayo mulai/ }));
    await u.click(screen.getByRole("radio", { name: /Tidur/ }));
    await u.click(screen.getByRole("button", { name: /Lanjut/ }));
    expect(screen.getByText(/belum dibuka/)).toBeTruthy();
    expect(screen.getByText("Langkah 3 dari 5")).toBeTruthy();
  });

  it("tanpa pelanggaran aksesibilitas otomatis", async () => {
    const { container } = render(<OnboardingFlow />);
    expect(await a11y(container)).toEqual([]);
    await userEvent.setup().click(screen.getByRole("button", { name: /Ayo mulai/ }));
    expect(await a11y(container)).toEqual([]);
  });
});

describe("alur keselamatan di alat", () => {
  it("teks berisiko menghentikan alur: kartu bantuan tampil dan misi tidak lanjut", async () => {
    const u = userEvent.setup();
    const onDone = vi.fn();
    const onExit = vi.fn();
    render(<TriggerJournal onDone={onDone} onExit={onExit} />);
    await u.click(screen.getByRole("button", { name: "Bosan" }));
    await u.type(screen.getByLabelText(/Apa yang kamu rasakan/), "aku pengen mati");
    await u.click(screen.getByRole("button", { name: "Simpan catatan" }));
    const alert = screen.getByRole("alert");
    expect(within(alert).getByText(/119 ekstensi 8/)).toBeTruthy();
    expect(within(alert).getByText("112")).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
    await u.click(screen.getByRole("button", { name: /lanjut nanti/ }));
    expect(onExit).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
  });

  it("teks biasa menyimpan catatan dan boleh lanjut", async () => {
    const u = userEvent.setup();
    const onDone = vi.fn();
    render(<TriggerJournal onDone={onDone} />);
    await u.click(screen.getByRole("button", { name: "Bosan" }));
    await u.type(screen.getByLabelText(/Apa yang kamu rasakan/), "capek karena tugas");
    await u.click(screen.getByRole("button", { name: "Simpan catatan" }));
    expect(screen.queryByRole("alert")).toBeNull();
    await u.click(screen.getByRole("button", { name: /Lanjut/ }));
    expect(onDone).toHaveBeenCalled();
    expect(getState().entries).toHaveLength(1);
  });

  it("kartu bantuan menyebut cloud hanya bila sinkron jurnal menyala", () => {
    const { rerender } = render(<SafetyCard />);
    expect(screen.getByText(/tersimpan di perangkatmu dan bisa kamu hapus/)).toBeTruthy();
    setSetting("cloudSync", true);
    setSetting("cloudJournal", true);
    rerender(<SafetyCard />);
    expect(screen.getByText(/di cloud karena sinkron jurnal menyala/)).toBeTruthy();
  });

  it("kartu bantuan lolos pemeriksaan aksesibilitas", async () => {
    const { container } = render(<SafetyCard onContinue={() => {}} />);
    expect(await a11y(container)).toEqual([]);
  });
});

describe("alat baru", () => {
  it("kartu kegiatan menyaring menurut waktu, energi, dan tempat lalu menyimpan pilihan", async () => {
    const u = userEvent.setup();
    const onDone = vi.fn();
    render(<ActivityDeck onDone={onDone} />);
    expect((screen.getByRole("button", { name: "Simpan pilihan" }) as HTMLButtonElement).disabled).toBe(true);
    await u.click(screen.getByRole("button", { name: "Sekitar 5 menit" }));
    await u.click(screen.getByRole("button", { name: "Rendah" }));
    await u.click(screen.getByRole("button", { name: "Di luar" }));
    const list = screen.getByRole("region", { name: "Kartu kegiatan" });
    const cards = within(list).getAllByRole("listitem");
    expect(cards.length).toBeGreaterThan(0);
    await u.click(within(cards[0]).getByRole("button"));
    await u.click(screen.getByRole("button", { name: "Simpan pilihan" }));
    await u.click(screen.getByRole("button", { name: /Lanjut/ }));
    expect(onDone).toHaveBeenCalled();
    expect(getState().entries[0].type).toBe("activity-deck");
  });

  it("teks bebas di kartu kegiatan dan perancang ruang ikut diperiksa keselamatan", async () => {
    const u = userEvent.setup();
    render(<EnvBuilder />);
    await u.type(screen.getByLabelText(/paling mengganggu/), "aku capek hidup");
    await u.click(screen.getByRole("button", { name: "Simpan rancangan" }));
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("tanpa pelanggaran aksesibilitas otomatis", async () => {
    const a = render(<ActivityDeck />);
    expect(await a11y(a.container)).toEqual([]);
    a.unmount();
    const b = render(<EnvBuilder />);
    expect(await a11y(b.container)).toEqual([]);
  });
});

describe("profil: hapus data dan akun", () => {
  async function renderProfile() {
    finishOnboarding("digital", null);
    const r = render(<ProfileView />);
    await screen.findByText(/Masuk sebagai a@b.c/);
    return r;
  }

  it("gagal menghapus data cloud: data lokal TIDAK dihapus dan pengguna diberi tahu", async () => {
    deleteCloud.mockResolvedValue(false);
    const u = userEvent.setup();
    await renderProfile();
    await u.click(screen.getByRole("button", { name: "Hapus semua data" }));
    await u.click(screen.getByRole("button", { name: /Ya, hapus semuanya/ }));
    expect(deleteCloud).toHaveBeenCalledWith("u1");
    expect(screen.getByText(/belum berhasil dihapus, jadi data di perangkat ini juga belum/)).toBeTruthy();
    expect(getState().profile.onboarded).toBe(true);
    expect(screen.getByRole("button", { name: "Hapus di perangkat ini saja" })).toBeTruthy();
  });

  it("teks penghapusan menyebut akun email tidak ikut terhapus", async () => {
    await renderProfile();
    expect(screen.getByText(/Akun emailmu tidak ikut terhapus/)).toBeTruthy();
  });

  it("hapus akun gagal: pesan jelas dan akun tetap", async () => {
    deleteAccount.mockResolvedValue(false);
    const u = userEvent.setup();
    await renderProfile();
    await u.click(screen.getByRole("button", { name: "Hapus akun" }));
    await u.click(screen.getByRole("button", { name: /Ya, hapus akunku/ }));
    expect(screen.getByText(/Akun belum berhasil dihapus/)).toBeTruthy();
    expect(screen.getByText(/Masuk sebagai a@b.c/)).toBeTruthy();
  });

  it("hapus akun berhasil: keluar dan sinkron dimatikan", async () => {
    deleteAccount.mockResolvedValue(true);
    const u = userEvent.setup();
    await renderProfile();
    setSetting("cloudSync", true);
    await u.click(screen.getByRole("button", { name: "Hapus akun" }));
    await u.click(screen.getByRole("button", { name: /Ya, hapus akunku/ }));
    expect(await screen.findByText(/Akun dan data cloud sudah dihapus/)).toBeTruthy();
    expect(getState().settings.cloudSync).toBe(false);
    expect(getState().settings.cloudJournal).toBe(false);
  });

  it("sakelar jurnal cloud nonaktif selama sinkron cloud mati", async () => {
    await renderProfile();
    const journal = screen.getByRole("switch", { name: "Sertakan catatan jurnal" }) as HTMLButtonElement;
    expect(journal.disabled).toBe(true);
    setSetting("cloudSync", true);
    expect(((await screen.findByRole("switch", { name: "Sertakan catatan jurnal" })) as HTMLButtonElement).disabled).toBe(false);
  });
});
