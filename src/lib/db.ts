import "server-only";
import { Pool, types, type PoolClient, type QueryResultRow } from "pg";

// timestamptz dikembalikan sebagai teks ISO (bukan objek Date), supaya aman dikirim ke komponen klien.
types.setTypeParser(1184, (value) => new Date(value).toISOString());

const globalForDb = globalThis as unknown as { __sapaPool?: Pool };

/**
 * Satu kolam koneksi per proses. Alamat database hanya dibaca di server (prd 6.4):
 * browser tidak pernah berbicara langsung ke database.
 */
export function getPool(): Pool {
  if (globalForDb.__sapaPool) return globalForDb.__sapaPool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL harus diisi di .env.local");
  }
  const pool = new Pool({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX) || 3,
    idleTimeoutMillis: 10_000,
    // Database gratis yang sedang tidur butuh beberapa detik untuk bangun.
    connectionTimeoutMillis: 15_000,
  });
  pool.on("error", () => {
    // Koneksi menganggur yang diputus server tidak boleh menjatuhkan proses.
  });
  globalForDb.__sapaPool = pool;
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function withClient<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    return await fn(client);
  } finally {
    client.release();
  }
}

/** Kode galat Postgres (mis. "23505" untuk bentrok unik), atau "" bila bukan galat database. */
export function dbErrorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code: unknown }).code ?? "")
    : "";
}
