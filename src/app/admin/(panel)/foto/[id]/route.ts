import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin";
import { queryOne } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Foto pengajuan hanya untuk admin yang sedang masuk (prd 4.4, 5.9). */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return new NextResponse("Tidak ditemukan.", { status: 404 });

  let admin = null;
  try {
    admin = await getAdmin();
  } catch {
    admin = null;
  }
  if (!admin) return new NextResponse("Tidak diizinkan.", { status: 401 });

  let photo;
  try {
    photo = await queryOne<{ mime_type: string; data: Buffer }>(
      "select mime_type, data from submission_photos where id = $1",
      [id],
    );
  } catch {
    return new NextResponse("Gagal memuat foto.", { status: 500 });
  }
  if (!photo) return new NextResponse("Tidak ditemukan.", { status: 404 });

  return new NextResponse(new Uint8Array(photo.data), {
    headers: {
      "Content-Type": photo.mime_type,
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      // Foto tidak boleh menjalankan skrip bila dibuka langsung.
      "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; sandbox",
    },
  });
}
