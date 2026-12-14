import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "../../scripts/password.mjs";
import { query, queryOne } from "./db";

export type AdminUser = { userId: string; displayName: string };

const COOKIE = "sapa_admin";
const SESSION_HOURS = 12;
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

// Hash palsu agar waktu respons sama baik email terdaftar maupun tidak.
let dummyHash: Promise<string> | null = null;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Admin = pemilik sesi yang masih berlaku di tabel admin_sessions (prd 5.9). */
export async function getAdmin(): Promise<AdminUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 200) return null;
  const row = await queryOne<{ id: string; display_name: string }>(
    `select a.id, a.display_name
       from admin_sessions s
       join admins a on a.id = s.admin_id
      where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
  return row ? { userId: row.id, displayName: row.display_name } : null;
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/masuk");
  return admin;
}

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function loginAdmin(email: string, password: string): Promise<LoginResult> {
  const generic = "Email atau kata sandi salah.";
  const admin = await queryOne<{
    id: string;
    password_hash: string;
    failed_attempts: number;
    locked_until: string | null;
  }>("select id, password_hash, failed_attempts, locked_until from admins where lower(email) = lower($1)", [
    email.trim(),
  ]);

  if (admin?.locked_until && new Date(admin.locked_until) > new Date()) {
    return { ok: false, error: `Terlalu banyak percobaan gagal. Coba lagi ${LOCK_MINUTES} menit kemudian.` };
  }

  dummyHash ??= hashPassword("tidak-dipakai-untuk-masuk");
  const valid = await verifyPassword(password, admin ? admin.password_hash : await dummyHash);

  if (!admin || !valid) {
    if (admin) {
      const failed = admin.failed_attempts + 1;
      await query(
        `update admins
            set failed_attempts = case when $2::int >= $3::int then 0 else $2::int end,
                locked_until = case when $2::int >= $3::int then now() + make_interval(mins => $4::int) else locked_until end
          where id = $1`,
        [admin.id, failed, MAX_FAILED, LOCK_MINUTES],
      );
    }
    return { ok: false, error: generic };
  }

  await query("update admins set failed_attempts = 0, locked_until = null where id = $1", [admin.id]);
  await query("delete from admin_sessions where expires_at < now()");

  const token = randomBytes(32).toString("base64url");
  await query(
    "insert into admin_sessions (token_hash, admin_id, expires_at) values ($1, $2, now() + make_interval(hours => $3::int))",
    [hashToken(token), admin.id, SESSION_HOURS],
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  return { ok: true };
}

export async function logoutAdmin(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    try {
      await query("delete from admin_sessions where token_hash = $1", [hashToken(token)]);
    } catch {
      // Cookie tetap dihapus di bawah.
    }
  }
  jar.delete(COOKIE);
}

export const ADMIN_COOKIE = COOKIE;
