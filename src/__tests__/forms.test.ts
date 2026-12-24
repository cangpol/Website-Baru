import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ lead: vi.fn(async (_arg: { data: { email: string } }) => ({ id: "lead-1" })), tur: vi.fn(async () => ({ id: "tur-1" })), ip: { v: "1.1.1.1" } }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": db.ip.v }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: { admissionLead: { create: db.lead }, campusTourBooking: { create: db.tur } } }));

import { submitAdmissionLead } from "@/app/actions/admission";

const awal = { success: false, message: "" };
const isian = (ubah: Record<string, string> = {}) => {
  const f = new FormData();
  const dasar: Record<string, string> = { fullName: "Budi Santoso", phoneWhatsapp: "081234567890", email: "Budi@Contoh.id", highSchool: "SMA Negeri 1", city: "Solo", ...ubah };
  for (const [k, v] of Object.entries(dasar)) f.set(k, v);
  return f;
};

describe("submitAdmissionLead", () => {
  beforeEach(() => {
    db.lead.mockClear();
    db.ip.v = `10.0.0.${Math.floor(Math.random() * 250)}`; // IP baru agar batas laju tidak terbawa antar tes
  });

  it("menyimpan isian sah dengan email huruf kecil", async () => {
    const hasil = await submitAdmissionLead(awal, isian());
    expect(hasil.success).toBe(true);
    expect(db.lead).toHaveBeenCalledOnce();
    expect(db.lead.mock.calls[0][0].data.email).toBe("budi@contoh.id");
  });

  it("menolak isian tidak sah tanpa menyentuh database", async () => {
    const hasil = await submitAdmissionLead(awal, isian({ email: "bukan-email", phoneWhatsapp: "12" }));
    expect(hasil.success).toBe(false);
    expect(Object.keys(hasil.errors ?? {})).toEqual(expect.arrayContaining(["email", "phoneWhatsapp"]));
    expect(db.lead).not.toHaveBeenCalled();
  });

  it("honeypot: bot diberi jawaban sukses tetapi tidak disimpan", async () => {
    const hasil = await submitAdmissionLead(awal, isian({ website: "http://spam.test" }));
    expect(hasil.success).toBe(true);
    expect(db.lead).not.toHaveBeenCalled();
  });

  it("membatasi 5 kiriman per IP lalu menolak", async () => {
    for (let i = 0; i < 5; i++) expect((await submitAdmissionLead(awal, isian())).success).toBe(true);
    const keenam = await submitAdmissionLead(awal, isian());
    expect(keenam.success).toBe(false);
    expect(keenam.message).toMatch(/Terlalu banyak/);
    expect(db.lead).toHaveBeenCalledTimes(5);
  });
});
