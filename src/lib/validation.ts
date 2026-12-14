import { z } from "zod";
import { isValidWhatsapp, normalizeWhatsapp } from "./whatsapp";

// Batas dari prd 5.3 dan 8.2.
export const LIMITS = {
  titleMin: 5,
  titleMax: 100,
  bodyMin: 20,
  bodyMax: 2000,
} as const;

// Lintang/bujur kasar untuk wilayah Indonesia, sekadar mencegah nilai asal-asalan.
const latitude = z.number().min(-11.5, "Titik lokasi di luar wilayah Indonesia.").max(6.5, "Titik lokasi di luar wilayah Indonesia.");
const longitude = z.number().min(94, "Titik lokasi di luar wilayah Indonesia.").max(141.5, "Titik lokasi di luar wilayah Indonesia.");

const digits = z
  .string()
  .regex(/^\d{1,3}$/, "Isi dengan angka 1 sampai 3 digit.")
  .optional();

export const submissionSchema = z
  .object({
    id: z.uuid("Permintaan tidak valid. Muat ulang halaman lalu coba lagi."),
    categoryId: z
      .number({ message: "Pilih kategori." })
      .int()
      .positive("Pilih kategori."),
    title: z
      .string()
      .trim()
      .min(LIMITS.titleMin, `Judul minimal ${LIMITS.titleMin} karakter.`)
      .max(LIMITS.titleMax, `Judul maksimal ${LIMITS.titleMax} karakter.`),
    body: z
      .string()
      .trim()
      .min(LIMITS.bodyMin, `Isi minimal ${LIMITS.bodyMin} karakter.`)
      .max(LIMITS.bodyMax, `Isi maksimal ${LIMITS.bodyMax.toLocaleString("id-ID")} karakter.`),
    latitude,
    longitude,
    rt: digits,
    rw: digits,
    mode: z.enum(["anonim", "identitas"], { message: "Pilih mode pengirim." }),
    isPublic: z.boolean(),
    consent: z.literal(true, { message: "Centang persetujuan untuk melanjutkan." }),
    name: z.string().trim().max(100, "Nama maksimal 100 karakter.").optional(),
    whatsapp: z.string().trim().max(30, "Nomor terlalu panjang.").optional(),
    email: z
      .string()
      .trim()
      .max(254, "Email terlalu panjang.")
      .pipe(z.email("Format email belum benar."))
      .optional(),
    address: z.string().trim().max(300, "Alamat maksimal 300 karakter.").optional(),
  })
  .superRefine((value, ctx) => {
    if (value.mode !== "identitas") return;
    if (!value.name || value.name.length < 2) {
      ctx.addIssue({ code: "custom", path: ["name"], message: "Isi nama Anda (minimal 2 karakter)." });
    }
    if (!value.whatsapp) {
      ctx.addIssue({ code: "custom", path: ["whatsapp"], message: "Isi nomor WhatsApp Anda." });
    } else if (!isValidWhatsapp(normalizeWhatsapp(value.whatsapp))) {
      ctx.addIssue({
        code: "custom",
        path: ["whatsapp"],
        message: "Nomor WhatsApp belum benar. Contoh: 081234567890.",
      });
    }
  });

export type SubmissionInput = z.infer<typeof submissionSchema>;
export type FieldErrors = Partial<Record<string, string>>;

function text(fd: FormData, key: string): string | undefined {
  const raw = fd.get(key);
  if (typeof raw !== "string") return undefined;
  const value = raw.trim();
  return value === "" ? undefined : value;
}

function number(fd: FormData, key: string): number | undefined {
  const raw = text(fd, key);
  if (raw === undefined) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

/** Mengubah FormData dari formulir menjadi data tervalidasi, atau daftar galat per kolom. */
export function parseSubmissionForm(
  fd: FormData,
):
  | { ok: true; data: SubmissionInput }
  | { ok: false; errors: FieldErrors } {
  const mode = text(fd, "mode");
  const raw = {
    id: text(fd, "id"),
    categoryId: number(fd, "categoryId"),
    title: text(fd, "title") ?? "",
    body: text(fd, "body") ?? "",
    latitude: number(fd, "latitude"),
    longitude: number(fd, "longitude"),
    rt: text(fd, "rt"),
    rw: text(fd, "rw"),
    mode,
    isPublic: fd.get("isPublic") === "on",
    consent: fd.get("consent") === "on",
    // Pada mode anonim, isian identitas diabaikan sepenuhnya (prd 4.3).
    name: mode === "identitas" ? text(fd, "name") : undefined,
    whatsapp: mode === "identitas" ? text(fd, "whatsapp") : undefined,
    email: mode === "identitas" ? text(fd, "email") : undefined,
    address: mode === "identitas" ? text(fd, "address") : undefined,
  };

  const parsed = submissionSchema.safeParse(raw);
  if (parsed.success) return { ok: true, data: parsed.data };

  const errors: FieldErrors = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!errors[key]) errors[key] = issue.message;
  }
  // Titik lokasi: pesan khusus bila belum ditandai.
  if (raw.latitude === undefined || raw.longitude === undefined) {
    errors.latitude = "Tandai titik lokasi di peta.";
    delete errors.longitude;
  }
  return { ok: false, errors };
}
