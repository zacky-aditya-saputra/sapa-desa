import "server-only";
import { query, queryOne } from "./db";
import { isSubmissionStatus, type SubmissionStatus } from "./status";

export const ADMIN_PAGE_SIZE = 20; // prd 5.9

export type AdminFilters = {
  status?: SubmissionStatus;
  categoryId?: number;
  from?: string; // YYYY-MM-DD (WIB)
  to?: string;
  mode?: "anonim" | "identitas";
  isPublic?: boolean;
  isHidden?: boolean;
  q?: string;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

type Raw = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function yesNo(v: string | undefined): boolean | undefined {
  return v === "ya" ? true : v === "tidak" ? false : undefined;
}

export function parseAdminFilters(raw: Raw): AdminFilters & { page: number } {
  const status = one(raw.status);
  const mode = one(raw.mode);
  const kategori = Number(one(raw.kategori));
  const from = one(raw.dari);
  const to = one(raw.sampai);
  const q = one(raw.q)?.trim().slice(0, 100);
  return {
    status: isSubmissionStatus(status) ? status : undefined,
    categoryId: Number.isInteger(kategori) && kategori > 0 ? kategori : undefined,
    from: from && DATE.test(from) ? from : undefined,
    to: to && DATE.test(to) ? to : undefined,
    mode: mode === "anonim" || mode === "identitas" ? mode : undefined,
    isPublic: yesNo(one(raw.publik)),
    isHidden: yesNo(one(raw.sembunyi)),
    q: q || undefined,
    page: Math.max(1, Math.floor(Number(one(raw.halaman))) || 1),
  };
}

/** Parameter URL untuk filter yang aktif (dipakai tautan paginasi dan tombol unduh). */
export function filtersToQuery(f: AdminFilters & { page?: number }): string {
  const p = new URLSearchParams();
  if (f.status) p.set("status", f.status);
  if (f.categoryId) p.set("kategori", String(f.categoryId));
  if (f.from) p.set("dari", f.from);
  if (f.to) p.set("sampai", f.to);
  if (f.mode) p.set("mode", f.mode);
  if (f.isPublic !== undefined) p.set("publik", f.isPublic ? "ya" : "tidak");
  if (f.isHidden !== undefined) p.set("sembunyi", f.isHidden ? "ya" : "tidak");
  if (f.q) p.set("q", f.q);
  if (f.page && f.page > 1) p.set("halaman", String(f.page));
  return p.toString();
}

// Escape karakter khusus pola LIKE agar pencarian bersifat harfiah.
function likeTerm(q: string): string {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export type AdminRow = {
  id: string;
  ticketCode: string;
  createdAt: string;
  category: string;
  title: string;
  anonymous: boolean;
  status: SubmissionStatus;
  isPublic: boolean;
  isHidden: boolean;
};

/** Menyusun klausa WHERE + parameter dari filter (dipakai daftar dan unduhan Excel). */
export function buildWhere(f: AdminFilters): { clause: string; params: unknown[] } {
  const where: string[] = [];
  const params: unknown[] = [];
  const add = (sql: string, value: unknown) => {
    params.push(value);
    where.push(sql.replace("?", `$${params.length}`));
  };
  if (f.status) add("s.status = ?", f.status);
  if (f.categoryId) add("s.category_id = ?", f.categoryId);
  if (f.from) add("s.created_at >= ?::timestamptz", `${f.from}T00:00:00+07:00`);
  if (f.to) add("s.created_at <= ?::timestamptz", `${f.to}T23:59:59.999+07:00`);
  if (f.mode) add("s.is_anonymous = ?", f.mode === "anonim");
  if (f.isPublic !== undefined) add("s.is_public = ?", f.isPublic);
  if (f.isHidden !== undefined) add("s.is_hidden = ?", f.isHidden);
  if (f.q) {
    params.push(likeTerm(f.q));
    const n = `$${params.length}`;
    // Nomor WA tersimpan sebagai 628...; pencarian "0812..." atau "+62812..." tetap harus cocok.
    let waTerm = n;
    if (/^[0-9+\s-]+$/.test(f.q)) {
      const digits = f.q.replace(/\D/g, "");
      const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
      params.push(likeTerm(normalized));
      waTerm = `$${params.length}`;
    }
    where.push(
      `(s.ticket_code ilike ${n} or s.title ilike ${n} or exists (
         select 1 from submission_identities i
          where i.submission_id = s.id and (i.name ilike ${n} or i.whatsapp ilike ${n} or i.whatsapp ilike ${waTerm})))`,
    );
  }
  return { clause: where.length ? `where ${where.join(" and ")}` : "", params };
}

export async function listAdminSubmissions(
  f: AdminFilters,
  page: number,
): Promise<{ rows: AdminRow[]; total: number }> {
  const { clause, params } = buildWhere(f);
  const [rows, count] = await Promise.all([
    query<{
      id: string;
      ticket_code: string;
      created_at: string;
      title: string;
      is_anonymous: boolean;
      status: string;
      is_public: boolean;
      is_hidden: boolean;
      category: string | null;
    }>(
      `select s.id, s.ticket_code, s.created_at, s.title, s.is_anonymous, s.status,
              s.is_public, s.is_hidden, c.name as category
         from submissions s join categories c on c.id = s.category_id
         ${clause}
        order by s.created_at desc
        limit ${ADMIN_PAGE_SIZE} offset ${(page - 1) * ADMIN_PAGE_SIZE}`,
      params,
    ),
    queryOne<{ n: number }>(`select count(*)::int as n from submissions s ${clause}`, params),
  ]);
  return {
    rows: rows.map((r) => ({
      id: r.id,
      ticketCode: r.ticket_code,
      createdAt: r.created_at,
      category: r.category ?? "Lainnya",
      title: r.title,
      anonymous: r.is_anonymous,
      status: isSubmissionStatus(r.status) ? r.status : "diterima",
      isPublic: r.is_public,
      isHidden: r.is_hidden,
    })),
    total: count?.n ?? 0,
  };
}

/** Jumlah pengajuan per status (P1, prd 5.9). */
export async function countByStatus(): Promise<Record<SubmissionStatus, number>> {
  const out: Record<SubmissionStatus, number> = { diterima: 0, diproses: 0, selesai: 0, ditolak: 0 };
  const rows = await query<{ status: string; n: number }>(
    "select status, count(*)::int as n from submissions group by status",
  );
  for (const r of rows) if (isSubmissionStatus(r.status)) out[r.status] = r.n;
  return out;
}

export type AdminDetail = {
  id: string;
  ticketCode: string;
  createdAt: string;
  category: string;
  title: string;
  body: string;
  latitude: number | null;
  longitude: number | null;
  rt: string | null;
  rw: string | null;
  anonymous: boolean;
  isPublic: boolean;
  isHidden: boolean;
  hiddenReason: string | null;
  hiddenNote: string | null;
  status: SubmissionStatus;
  identity: { name: string; whatsapp: string; email: string | null; address: string | null } | null;
  photos: { id: string; mimeType: string; sizeBytes: number }[];
  history: { status: SubmissionStatus; note: string | null; createdAt: string }[];
};

export async function getAdminDetail(id: string): Promise<AdminDetail | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const s = await queryOne<Record<string, any>>( // eslint-disable-line @typescript-eslint/no-explicit-any
    `select s.*, c.name as category
       from submissions s join categories c on c.id = s.category_id
      where s.id = $1`,
    [id],
  );
  if (!s) return null;

  const [identity, photos, history] = await Promise.all([
    queryOne<{ name: string; whatsapp: string; email: string | null; address: string | null }>(
      "select name, whatsapp, email, address from submission_identities where submission_id = $1",
      [id],
    ),
    // Isi foto (bytea) sengaja tidak ikut dimuat di sini.
    query<{ id: string; mime_type: string; size_bytes: number }>(
      "select id, mime_type, size_bytes from submission_photos where submission_id = $1 order by created_at",
      [id],
    ),
    query<{ status: string; response_note: string | null; created_at: string }>(
      "select status, response_note, created_at from status_history where submission_id = $1 order by created_at desc, id desc",
      [id],
    ),
  ]);

  return {
    id: s.id,
    ticketCode: s.ticket_code,
    createdAt: s.created_at,
    category: s.category ?? "Lainnya",
    title: s.title,
    body: s.body,
    latitude: s.latitude,
    longitude: s.longitude,
    rt: s.rt,
    rw: s.rw,
    anonymous: s.is_anonymous,
    isPublic: s.is_public,
    isHidden: s.is_hidden,
    hiddenReason: s.hidden_reason,
    hiddenNote: s.hidden_note,
    status: isSubmissionStatus(s.status) ? s.status : "diterima",
    identity: identity ?? null,
    photos: photos.map((p) => ({ id: p.id, mimeType: p.mime_type, sizeBytes: p.size_bytes })),
    history: history.map((h) => ({
      status: isSubmissionStatus(h.status) ? h.status : "diterima",
      note: h.response_note,
      createdAt: h.created_at,
    })),
  };
}
