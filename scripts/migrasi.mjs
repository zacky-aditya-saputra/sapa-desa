// Menyiapkan database: menjalankan db/migrations/*.sql yang belum pernah dijalankan,
// lalu db/seed.sql (aman dijalankan ulang). Pakai: npm run db:siap
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "db");
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL belum diisi di .env.local");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 20000 });
await client.connect();
try {
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const done = new Set((await client.query("select name from schema_migrations")).rows.map((r) => r.name));
  const files = (await readdir(join(root, "migrations"))).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    if (done.has(file)) {
      console.log(`lewati   ${file} (sudah dijalankan)`);
      continue;
    }
    const sql = await readFile(join(root, "migrations", file), "utf8");
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
      console.log(`jalankan ${file}`);
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
  }

  await client.query(await readFile(join(root, "seed.sql"), "utf8"));
  console.log("seed     kategori awal siap");
  console.log("Database siap.");
} catch (error) {
  console.error("Gagal:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
