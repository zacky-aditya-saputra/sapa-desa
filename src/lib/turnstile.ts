import "server-only";

/**
 * Verifikasi token Cloudflare Turnstile di server (prd 6.4).
 * Alamat IP warga sengaja tidak diteruskan ke Cloudflare.
 * Tanpa kunci rahasia: di produksi ditolak, di pengembangan dilewati.
 */
export async function verifyTurnstile(token: unknown): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") return false;
    console.warn("[turnstile] TURNSTILE_SECRET_KEY kosong, verifikasi dilewati (hanya pengembangan).");
    return true;
  }
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return false;
  }
  try {
    const body = new URLSearchParams({ secret, response: token });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      cache: "no-store",
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
