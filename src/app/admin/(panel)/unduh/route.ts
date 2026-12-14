import ExcelJS from "exceljs";
import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/admin";
import { buildWhere, parseAdminFilters } from "@/lib/admin-data";
import { compactDate, formatDateTime } from "@/lib/dates";
import { query } from "@/lib/db";
import { HIDE_REASON_LABEL, STATUS_LABEL, isHideReason, isSubmissionStatus } from "@/lib/status";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ROWS = 10_000;

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function GET(request: NextRequest) {
  let admin;
  try {
    admin = await getAdmin();
  } catch {
    admin = null;
  }
  if (!admin) return new NextResponse("Tidak diizinkan.", { status: 401 });

  const raw: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((v, k) => (raw[k] = v));
  const filters = parseAdminFilters(raw);
  const { clause, params } = buildWhere(filters);
  let rows: Record<string, any>[];
  try {
    rows = await query(
      `select s.*, c.name as category, i.name as i_name, i.whatsapp as i_wa, i.email as i_email,
              i.address as i_address,
              (select h.response_note from status_history h
                where h.submission_id = s.id and h.response_note is not null
                order by h.created_at desc, h.id desc limit 1) as last_note
         from submissions s
         join categories c on c.id = s.category_id
         left join submission_identities i on i.submission_id = s.id
         ${clause}
        order by s.created_at desc
        limit ${MAX_ROWS}`,
      params,
    );
  } catch {
    return new NextResponse("Gagal menyiapkan file.", { status: 500 });
  }

  const wb = new ExcelJS.Workbook();
  wb.creator = "SAPA Desa";
  const ws = wb.addWorksheet("Pengajuan", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = [
    { header: "Kode tiket", key: "ticket", width: 16 },
    { header: "Tanggal kirim", key: "date", width: 24 },
    { header: "Kategori", key: "category", width: 26 },
    { header: "Judul", key: "title", width: 36 },
    { header: "Isi", key: "body", width: 60 },
    { header: "RT", key: "rt", width: 6 },
    { header: "RW", key: "rw", width: 6 },
    { header: "Lintang", key: "lat", width: 13 },
    { header: "Bujur", key: "lng", width: 13 },
    { header: "Mode", key: "mode", width: 12 },
    { header: "Nama", key: "name", width: 24 },
    { header: "No. WA", key: "wa", width: 16 },
    { header: "Email", key: "email", width: 26 },
    { header: "Alamat", key: "address", width: 36 },
    { header: "Status", key: "status", width: 12 },
    { header: "Tanggapan terakhir", key: "note", width: 44 },
    { header: "Tampil publik", key: "public", width: 14 },
    { header: "Disembunyikan", key: "hidden", width: 14 },
    { header: "Alasan disembunyikan", key: "reason", width: 26 },
  ];
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).alignment = { vertical: "middle", wrapText: true };

  for (const r of rows) {
    ws.addRow({
      ticket: r.ticket_code,
      date: formatDateTime(r.created_at),
      category: r.category ?? "Lainnya",
      title: r.title,
      body: r.body,
      rt: r.rt ?? "",
      rw: r.rw ?? "",
      lat: r.latitude ?? "",
      lng: r.longitude ?? "",
      mode: r.is_anonymous ? "Anonim" : "Identitas",
      name: r.i_name ?? "",
      wa: r.i_wa ?? "",
      email: r.i_email ?? "",
      address: r.i_address ?? "",
      status: isSubmissionStatus(r.status) ? STATUS_LABEL[r.status as keyof typeof STATUS_LABEL] : r.status,
      note: r.last_note ?? "",
      public: r.is_public ? "Ya" : "Tidak",
      hidden: r.is_hidden ? "Ya" : "Tidak",
      reason: isHideReason(r.hidden_reason) ? HIDE_REASON_LABEL[r.hidden_reason as keyof typeof HIDE_REASON_LABEL] : "",
    });
  }
  // Kolom teks agar nomor WA dan RT/RW tidak diubah Excel menjadi angka.
  for (const key of ["rt", "rw", "wa"]) ws.getColumn(key).numFmt = "@";
  ws.getColumn("body").alignment = { wrapText: true, vertical: "top" };
  ws.getColumn("note").alignment = { wrapText: true, vertical: "top" };

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="sapa-desa-pengajuan-${compactDate()}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
