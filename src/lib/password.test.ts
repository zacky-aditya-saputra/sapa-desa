import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../../scripts/password.mjs";

describe("hash kata sandi", () => {
  it("menerima kata sandi yang benar dan menolak yang salah", async () => {
    const hash = await hashPassword("kata-sandi-uji-123");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("kata-sandi-uji-123", hash)).toBe(true);
    expect(await verifyPassword("kata-sandi-uji-124", hash)).toBe(false);
  });

  it("memakai garam acak sehingga hash berbeda untuk kata sandi sama", async () => {
    expect(await hashPassword("sama-saja-123")).not.toBe(await hashPassword("sama-saja-123"));
  });

  it("menolak format hash yang rusak tanpa melempar galat", async () => {
    expect(await verifyPassword("apa-saja", "bukan-hash")).toBe(false);
    expect(await verifyPassword("apa-saja", "scrypt$1$2$3$x")).toBe(false);
  });
});
