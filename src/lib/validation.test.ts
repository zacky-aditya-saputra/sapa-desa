import { describe, expect, it } from "vitest";
import { parseSubmissionForm } from "./validation";

function form(over: Record<string, string> = {}): FormData {
  const fd = new FormData();
  const base: Record<string, string> = {
    id: "3b9d6c52-0a52-4d8e-9a0f-2f3a9f7d1c11",
    categoryId: "1",
    title: "Lampu jalan mati",
    body: "Lampu jalan di gang masuk sudah mati beberapa minggu.",
    latitude: "-7.0526",
    longitude: "110.3470",
    mode: "anonim",
    consent: "on",
    ...over,
  };
  for (const [k, v] of Object.entries(base)) fd.set(k, v);
  return fd;
}

describe("validasi pengajuan", () => {
  it("menerima pengajuan anonim dan membuang isian identitas", () => {
    const fd = form({ name: "Budi", whatsapp: "08123456789", email: "a@b.id" });
    const r = parseSubmissionForm(fd);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.name).toBeUndefined();
      expect(r.data.whatsapp).toBeUndefined();
      expect(r.data.email).toBeUndefined();
    }
  });

  it("mode identitas wajib nama dan No. WA yang valid", () => {
    const r = parseSubmissionForm(form({ mode: "identitas" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.name).toBeTruthy();
      expect(r.errors.whatsapp).toBeTruthy();
    }
    const bad = parseSubmissionForm(form({ mode: "identitas", name: "Budi", whatsapp: "12345" }));
    expect(bad.ok).toBe(false);
    const ok = parseSubmissionForm(form({ mode: "identitas", name: "Budi", whatsapp: "0812-3456-7890" }));
    expect(ok.ok).toBe(true);
  });

  it("judul dan isi punya batas panjang", () => {
    const r = parseSubmissionForm(form({ title: "abc", body: "pendek" }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.title).toBeTruthy();
      expect(r.errors.body).toBeTruthy();
    }
  });

  it("titik lokasi wajib, dan persetujuan wajib", () => {
    const fd = form();
    fd.delete("latitude");
    fd.delete("longitude");
    fd.delete("consent");
    const r = parseSubmissionForm(fd);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.latitude).toBe("Tandai titik lokasi di peta.");
      expect(r.errors.consent).toBeTruthy();
    }
  });

  it("RT/RW harus 1-3 digit", () => {
    expect(parseSubmissionForm(form({ rt: "03", rw: "12" })).ok).toBe(true);
    expect(parseSubmissionForm(form({ rt: "abc" })).ok).toBe(false);
    expect(parseSubmissionForm(form({ rw: "1234" })).ok).toBe(false);
  });
});
