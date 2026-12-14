"use server";

import { query, queryOne } from "@/lib/db";
import { isSubmissionStatus, type SubmissionStatus } from "@/lib/status";
import { normalizeTicketInput } from "@/lib/ticket";
import { verifyTurnstile } from "@/lib/turnstile";

export type StatusResult = {
  category: string;
  title: string;
  createdAt: string;
  status: SubmissionStatus;
  history: { status: SubmissionStatus; note: string | null; createdAt: string }[];
};

export type StatusState = {
  /** Berubah setiap pencarian agar formulir tahu kapan token Turnstile perlu diperbarui. */
  nonce: number;
  error?: string;
  result?: StatusResult;
};

const NOT_FOUND = "Kode tiket tidak ditemukan. Periksa kembali penulisannya.";

// Pembatas sederhana per instans server (tanpa menyimpan IP atau data perangkat):
// terlalu banyak pencarian gagal dalam semenit membuat pencarian berhenti sementara.
// Perlindungan utamanya tetap Turnstile dan ruang kode yang sangat besar (31^8).
const failures: number[] = [];
const WINDOW_MS = 60_000;
const MAX_FAILURES = 30;

function tooManyFailures(): boolean {
  const now = Date.now();
  while (failures.length && now - failures[0] > WINDOW_MS) failures.shift();
  return failures.length >= MAX_FAILURES;
}

// Kode tiket tidak pernah ditulis ke log (prd 4.4) dan tidak masuk URL (dikirim lewat POST).
export async function lookupStatus(_prev: StatusState, formData: FormData): Promise<StatusState> {
  const nonce = Date.now();

  if (tooManyFailures()) {
    return { nonce, error: "Terlalu banyak percobaan. Tunggu satu menit lalu coba lagi." };
  }

  if (!(await verifyTurnstile(formData.get("cf-turnstile-response")))) {
    return { nonce, error: "Verifikasi anti-spam gagal. Tunggu sebentar lalu coba lagi." };
  }

  const raw = formData.get("kode");
  const code = typeof raw === "string" && raw.length <= 40 ? normalizeTicketInput(raw) : null;
  if (!code) {
    failures.push(Date.now());
    return { nonce, error: NOT_FOUND };
  }

  let found;
  try {
    found = await queryOne<{ id: string; title: string; status: string; created_at: string; category: string | null }>(
      `select s.id, s.title, s.status, s.created_at, c.name as category
         from submissions s join categories c on c.id = s.category_id
        where s.ticket_code = $1`,
      [code],
    );
  } catch {
    console.error("[cek-status] pencarian gagal");
    return { nonce, error: "Pencarian belum bisa dilakukan. Silakan coba lagi." };
  }
  if (!found) {
    failures.push(Date.now());
    return { nonce, error: NOT_FOUND };
  }

  const history = await query<{ status: string; response_note: string | null; created_at: string }>(
    "select status, response_note, created_at from status_history where submission_id = $1 order by created_at desc, id desc",
    [found.id],
  ).catch(() => []);

  return {
    nonce,
    result: {
      category: found.category ?? "Lainnya",
      title: found.title,
      createdAt: found.created_at,
      status: isSubmissionStatus(found.status) ? found.status : "diterima",
      // Hanya status, tanggapan, dan waktu. Tidak ada identitas, lokasi, atau foto (prd 5.4).
      history: history.map((h) => ({
        status: isSubmissionStatus(h.status) ? h.status : "diterima",
        note: h.response_note,
        createdAt: h.created_at,
      })),
    },
  };
}
