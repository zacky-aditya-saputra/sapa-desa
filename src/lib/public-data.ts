import "server-only";
import { query, queryOne } from "./db";
import { isSubmissionStatus, type SubmissionStatus } from "./status";

// Hanya kolom yang boleh tampil di publik (prd 4.6, 5.5):
// tanpa identitas, kode tiket, foto, atau titik lokasi.
const PUBLIC_SELECT = `s.id, s.title, s.body, s.rt, s.rw, s.status, s.created_at, c.name as category`;
const PUBLIC_FROM = `from submissions s join categories c on c.id = s.category_id`;
const PUBLIC_WHERE = `s.is_public = true and s.is_hidden = false`;

export type PublicSubmission = {
  id: string;
  title: string;
  body: string;
  rt: string | null;
  rw: string | null;
  status: SubmissionStatus;
  createdAt: string;
  category: string;
};

type Row = {
  id: string;
  title: string;
  body: string;
  rt: string | null;
  rw: string | null;
  status: string;
  created_at: string;
  category: string | null;
};

function toPublic(row: Row): PublicSubmission {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    rt: row.rt,
    rw: row.rw,
    status: isSubmissionStatus(row.status) ? row.status : "diterima",
    createdAt: row.created_at,
    category: row.category ?? "Lainnya",
  };
}

export type Category = { id: number; name: string };

export async function listCategories(): Promise<Category[]> {
  return query<Category>("select id, name from categories where is_active order by sort_order");
}

export const PAGE_SIZE = 12; // prd 5.5

export async function listPublicSubmissions(opts: {
  categoryId?: number;
  status?: SubmissionStatus;
  page: number;
}): Promise<{ items: PublicSubmission[]; total: number }> {
  const where = [PUBLIC_WHERE];
  const params: unknown[] = [];
  if (opts.categoryId) {
    params.push(opts.categoryId);
    where.push(`s.category_id = $${params.length}`);
  }
  if (opts.status) {
    params.push(opts.status);
    where.push(`s.status = $${params.length}`);
  }
  const clause = where.join(" and ");
  const [rows, count] = await Promise.all([
    query<Row>(
      `select ${PUBLIC_SELECT} ${PUBLIC_FROM} where ${clause}
        order by s.created_at desc limit ${PAGE_SIZE} offset ${(opts.page - 1) * PAGE_SIZE}`,
      params,
    ),
    queryOne<{ n: number }>(`select count(*)::int as n ${PUBLIC_FROM} where ${clause}`, params),
  ]);
  return { items: rows.map(toPublic), total: count?.n ?? 0 };
}

export async function latestPublicSubmissions(limit = 3): Promise<PublicSubmission[]> {
  const rows = await query<Row>(
    `select ${PUBLIC_SELECT} ${PUBLIC_FROM} where ${PUBLIC_WHERE}
      order by s.created_at desc limit $1`,
    [limit],
  );
  return rows.map(toPublic);
}

export type PublicDetail = PublicSubmission & {
  history: { status: SubmissionStatus; note: string | null; createdAt: string }[];
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Mengembalikan null bila tidak ada, tidak publik, atau disembunyikan (prd 5.6: 404). */
export async function getPublicSubmission(id: string): Promise<PublicDetail | null> {
  if (!UUID.test(id)) return null;
  const row = await queryOne<Row>(
    `select ${PUBLIC_SELECT} ${PUBLIC_FROM} where ${PUBLIC_WHERE} and s.id = $1`,
    [id],
  );
  if (!row) return null;

  const history = await query<{ status: string; response_note: string | null; created_at: string }>(
    "select status, response_note, created_at from status_history where submission_id = $1 order by created_at desc, id desc",
    [id],
  );
  return {
    ...toPublic(row),
    history: history.map((h) => ({
      status: isSubmissionStatus(h.status) ? h.status : "diterima",
      note: h.response_note,
      createdAt: h.created_at,
    })),
  };
}
