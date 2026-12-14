// Membuat admin baru, atau mengganti kata sandi admin yang sudah ada.
// Pakai: npm run admin:buat
// (Untuk otomatisasi bisa memakai ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD.)
import { createInterface } from "node:readline";
import pg from "pg";
import { hashPassword } from "./password.mjs";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL belum diisi di .env.local");
  process.exit(1);
}

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (text) => {
        if (text.includes(question)) rl.output.write(text);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

const email = process.env.ADMIN_EMAIL || (await ask("Email admin: "));
const name = process.env.ADMIN_NAME || (await ask("Nama tampilan (mis. Admin Kelurahan): ")) || "Admin Kelurahan";
const password = process.env.ADMIN_PASSWORD || (await ask("Kata sandi (minimal 10 karakter): ", true));

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Email tidak valid.");
  process.exit(1);
}
if (password.length < 10) {
  console.error("Kata sandi minimal 10 karakter.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 20000 });
await client.connect();
try {
  const hash = await hashPassword(password);
  const result = await client.query(
    `insert into admins (email, password_hash, display_name)
     values ($1, $2, $3)
     on conflict (lower(email)) do update
       set password_hash = excluded.password_hash,
           display_name = excluded.display_name,
           failed_attempts = 0,
           locked_until = null
     returning (xmax = 0) as dibuat`,
    [email, hash, name],
  );
  // Semua sesi lama akun ini dicabut saat kata sandi diganti.
  await client.query("delete from admin_sessions where admin_id = (select id from admins where lower(email) = lower($1))", [email]);
  console.log(result.rows[0].dibuat ? `Admin dibuat: ${email}` : `Kata sandi diperbarui: ${email}`);
} catch (error) {
  console.error("Gagal:", error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
