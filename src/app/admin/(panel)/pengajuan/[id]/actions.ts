"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { dbErrorCode, query } from "@/lib/db";
import { isHideReason, isSubmissionStatus } from "@/lib/status";

export type ActionState = { nonce: number; ok?: string; error?: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function refresh(id: string) {
  // Beranda di-cache 60 detik, jadi disegarkan agar perubahan langsung tampil (prd 5.6).
  revalidatePath("/");
  revalidatePath("/aspirasi");
  revalidatePath(`/aspirasi/${id}`);
  revalidatePath("/admin");
  revalidatePath(`/admin/pengajuan/${id}`);
}

export async function changeStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const nonce = Date.now();
  const admin = await requireAdmin();
  const id = formData.get("id");
  const status = formData.get("status");
  const noteRaw = formData.get("note");
  const note = typeof noteRaw === "string" ? noteRaw.trim() : "";

  if (typeof id !== "string" || !UUID.test(id) || !isSubmissionStatus(status)) {
    return { nonce, error: "Permintaan tidak valid." };
  }
  if (status === "ditolak" && !note) {
    return { nonce, error: "Alasan penolakan wajib diisi." };
  }
  if (note.length > 1000) {
    return { nonce, error: "Tanggapan terlalu panjang (maksimal 1.000 karakter)." };
  }

  try {
    await query("select change_submission_status($1::uuid, $2::uuid, $3::submission_status, $4)", [
      id,
      admin.userId,
      status,
      note || null,
    ]);
  } catch (error) {
    if (dbErrorCode(error) === "22023") {
      return { nonce, error: "Tidak ada perubahan. Ubah status atau isi tanggapan baru." };
    }
    console.error("[admin] ubah status gagal", dbErrorCode(error));
    return { nonce, error: "Status belum tersimpan. Silakan coba lagi." };
  }
  refresh(id);
  return { nonce, ok: "Status tersimpan." };
}

export async function setHidden(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const nonce = Date.now();
  await requireAdmin();
  const id = formData.get("id");
  const action = formData.get("aksi");
  if (typeof id !== "string" || !UUID.test(id)) return { nonce, error: "Permintaan tidak valid." };

  if (action === "tampilkan") {
    try {
      await query(
        "update submissions set is_hidden = false, hidden_reason = null, hidden_note = null, updated_at = now() where id = $1",
        [id],
      );
    } catch {
      return { nonce, error: "Belum tersimpan. Silakan coba lagi." };
    }
    refresh(id);
    return { nonce, ok: "Pengajuan ditampilkan kembali." };
  }

  const reason = formData.get("alasan");
  const noteRaw = formData.get("catatan");
  if (!isHideReason(reason)) return { nonce, error: "Pilih alasan menyembunyikan." };
  const note = typeof noteRaw === "string" ? noteRaw.trim().slice(0, 500) : "";

  try {
    await query(
      "update submissions set is_hidden = true, hidden_reason = $2::hide_reason, hidden_note = $3, updated_at = now() where id = $1",
      [id, reason, note || null],
    );
  } catch {
    return { nonce, error: "Belum tersimpan. Silakan coba lagi." };
  }
  refresh(id);
  return { nonce, ok: "Pengajuan disembunyikan dari publik." };
}
