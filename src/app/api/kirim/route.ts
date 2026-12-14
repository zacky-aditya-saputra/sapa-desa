import { NextResponse } from "next/server";
import { MAX_PHOTO_BYTES } from "@/lib/site";
import { preparePhoto } from "@/lib/photo";
import { dbErrorCode, query, queryOne } from "@/lib/db";
import { generateTicketCode } from "@/lib/ticket";
import { verifyTurnstile } from "@/lib/turnstile";
import { normalizeWhatsapp } from "@/lib/whatsapp";
import { parseSubmissionForm } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

// Catatan privasi (prd 4.3, 6.4): tidak ada IP, user agent, isi pengajuan, identitas, atau
// kode tiket yang ditulis ke log. Hanya kode galat yang dicatat.
export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_PHOTO_BYTES + 512 * 1024) {
    return reply(413, { ok: false, message: "Kiriman terlalu besar. Perkecil ukuran foto." });
  }

  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return reply(400, {
      ok: false,
      message: "Kiriman tidak bisa dibaca. Muat ulang halaman lalu coba lagi.",
    });
  }

  // Honeypot (prd 5.3): bot mengisi kolom tersembunyi. Pura-pura berhasil, tidak disimpan.
  const trap = fd.get("website");
  if (typeof trap === "string" && trap.trim() !== "") {
    return reply(200, { ok: true, ticket: generateTicketCode() });
  }

  if (!(await verifyTurnstile(fd.get("cf-turnstile-response")))) {
    return reply(400, {
      ok: false,
      captcha: true,
      message: "Verifikasi anti-spam gagal. Tunggu sebentar lalu coba lagi.",
    });
  }

  const parsed = parseSubmissionForm(fd);
  if (!parsed.ok) return reply(422, { ok: false, errors: parsed.errors });
  const input = parsed.data;

  // Kiriman ganda (klik dua kali): id yang sama mengembalikan kode tiket yang sama.
  try {
    const existing = await queryOne<{ ticket_code: string }>(
      "select ticket_code from submissions where id = $1",
      [input.id],
    );
    if (existing) return reply(200, { ok: true, ticket: existing.ticket_code });

    const category = await queryOne<{ id: number }>(
      "select id from categories where id = $1 and is_active",
      [input.categoryId],
    );
    if (!category) return reply(422, { ok: false, errors: { categoryId: "Pilih kategori." } });
  } catch (error) {
    console.error(`[kirim] database tidak bisa dihubungi (kode ${dbErrorCode(error) || "?"})`);
    return reply(503, {
      ok: false,
      message: "Layanan belum siap digunakan. Silakan coba beberapa saat lagi.",
    });
  }

  // Foto (opsional): diperiksa ulang dan dibersihkan di server, lalu disimpan di database.
  let photo: { data: Buffer; mime: string } | null = null;
  const file = fd.get("foto");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_PHOTO_BYTES) {
      return reply(422, { ok: false, errors: { foto: "Foto maksimal 5 MB." } });
    }
    const prepared = preparePhoto(new Uint8Array(await file.arrayBuffer()));
    if (!prepared) {
      return reply(422, {
        ok: false,
        errors: { foto: "Foto harus berupa JPEG atau WebP yang valid." },
      });
    }
    photo = { data: Buffer.from(prepared.data), mime: prepared.kind.mime };
  }

  const isAnonymous = input.mode === "anonim";
  let ticket: string | null = null;
  let lastCode = "";
  for (let attempt = 0; attempt < 5 && !ticket; attempt++) {
    try {
      const rows = await query<{ ticket: string }>(
        "select create_submission($1::uuid, $2, $3::smallint, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16::bytea, $17) as ticket",
        [
          input.id,
          generateTicketCode(),
          input.categoryId,
          input.title,
          input.body,
          input.latitude,
          input.longitude,
          input.rt ?? null,
          input.rw ?? null,
          isAnonymous,
          input.isPublic,
          // Mode anonim: identitas tidak pernah dikirim ke database.
          isAnonymous ? null : (input.name ?? null),
          isAnonymous || !input.whatsapp ? null : normalizeWhatsapp(input.whatsapp),
          isAnonymous ? null : (input.email ?? null),
          isAnonymous ? null : (input.address ?? null),
          photo?.data ?? null,
          photo?.mime ?? null,
        ],
      );
      ticket = rows[0]?.ticket ?? null;
    } catch (error) {
      lastCode = dbErrorCode(error);
      if (lastCode !== "23505") break; // hanya bentrok kode tiket yang layak diulang
    }
  }

  if (!ticket) {
    console.error(`[kirim] simpan pengajuan gagal (kode ${lastCode || "?"})`);
    return reply(500, {
      ok: false,
      message: "Pengajuan belum bisa disimpan. Isian Anda tidak hilang, silakan coba lagi.",
    });
  }

  return reply(200, { ok: true, ticket });
}
