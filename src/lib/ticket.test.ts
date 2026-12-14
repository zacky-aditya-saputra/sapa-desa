import { describe, expect, it } from "vitest";
import { TICKET_ALPHABET, TICKET_PATTERN, generateTicketCode, normalizeTicketInput } from "./ticket";

describe("kode tiket", () => {
  it("berformat SAPA-XXXXXXXX dengan alfabet yang aman", () => {
    for (let i = 0; i < 500; i++) {
      const code = generateTicketCode();
      expect(code).toMatch(TICKET_PATTERN);
      for (const ch of code.slice(5)) expect(TICKET_ALPHABET).toContain(ch);
    }
  });

  it("tidak memakai karakter yang mirip (0, O, 1, I, L)", () => {
    for (const ch of "01OIL") expect(TICKET_ALPHABET).not.toContain(ch);
  });

  it("jarang bentrok pada 5000 kode", () => {
    const set = new Set(Array.from({ length: 5000 }, generateTicketCode));
    expect(set.size).toBeGreaterThan(4990);
  });

  it("menerima huruf kecil, spasi, dan tanda hubung", () => {
    expect(normalizeTicketInput("sapa-k7m2xp4r")).toBe("SAPA-K7M2XP4R");
    expect(normalizeTicketInput("  K7M2 XP4R ")).toBe("SAPA-K7M2XP4R");
    expect(normalizeTicketInput("SAPA K7M2-XP4R")).toBe("SAPA-K7M2XP4R");
  });

  it("menolak bentuk yang mustahil", () => {
    expect(normalizeTicketInput("")).toBeNull();
    expect(normalizeTicketInput("SAPA-123")).toBeNull();
    expect(normalizeTicketInput("SAPA-K7M2XP40")).toBeNull(); // 0 tidak ada di alfabet
    expect(normalizeTicketInput("SAPA-K7M2XP4RR")).toBeNull();
  });
});
