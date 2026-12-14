import { describe, expect, it } from "vitest";
import { buildWhatsappLink, buildWhatsappMessage, isValidWhatsapp, normalizeWhatsapp } from "./whatsapp";

describe("nomor WhatsApp", () => {
  it("menormalkan ke 628...", () => {
    expect(normalizeWhatsapp("0812-3456-7890")).toBe("6281234567890");
    expect(normalizeWhatsapp("+62 812 3456 7890")).toBe("6281234567890");
    expect(normalizeWhatsapp("6281234567890")).toBe("6281234567890");
  });
  it("memvalidasi", () => {
    expect(isValidWhatsapp("6281234567890")).toBe(true);
    expect(isValidWhatsapp("62812")).toBe(false);
    expect(isValidWhatsapp("6221234567890")).toBe(false);
    expect(isValidWhatsapp("628123456789012345")).toBe(false);
  });
});

const base = { name: "Budi", ticketCode: "SAPA-K7M2XP4R", title: "Lampu mati", checkStatusUrl: "https://x.id/cek-status" };

describe("pesan WhatsApp", () => {
  it("diterima memuat kode dan judul", () => {
    const m = buildWhatsappMessage({ ...base, status: "diterima", response: null });
    expect(m).toContain("Kode tiket: SAPA-K7M2XP4R");
    expect(m).toContain("Judul: Lampu mati");
  });
  it("baris tanggapan dihapus bila kosong", () => {
    const m = buildWhatsappMessage({ ...base, status: "diproses", response: "  " });
    expect(m).not.toContain("{tanggapan}");
    expect(m).not.toMatch(/\n\n\n/);
  });
  it("menyertakan tanggapan bila ada", () => {
    const m = buildWhatsappMessage({ ...base, status: "ditolak", response: "Di luar wewenang" });
    expect(m).toContain("Alasan: Di luar wewenang");
  });
  it("tautan wa.me di-encode", () => {
    const link = buildWhatsappLink("6281234567890", "Halo Budi\nterima kasih");
    expect(link).toBe("https://wa.me/6281234567890?text=Halo%20Budi%0Aterima%20kasih");
  });
});
