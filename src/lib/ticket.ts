import { randomInt } from "node:crypto";

// prd 4.4: alfabet tanpa 0, O, 1, I, L.
export const TICKET_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const TICKET_PREFIX = "SAPA-";
export const TICKET_LENGTH = 8;

export const TICKET_PATTERN = new RegExp(
  `^${TICKET_PREFIX}[${TICKET_ALPHABET}]{${TICKET_LENGTH}}$`,
);

/** Membuat kode tiket acak yang aman secara kriptografis. */
export function generateTicketCode(): string {
  let body = "";
  for (let i = 0; i < TICKET_LENGTH; i++) {
    body += TICKET_ALPHABET[randomInt(TICKET_ALPHABET.length)];
  }
  return `${TICKET_PREFIX}${body}`;
}

/**
 * Merapikan masukan warga menjadi format kode tiket.
 * Tidak peka huruf besar/kecil, spasi dan tanda hubung diabaikan (prd 4.4).
 * Mengembalikan null bila bentuknya tidak mungkin sebuah kode tiket.
 */
export function normalizeTicketInput(input: string): string | null {
  let value = input.toUpperCase().replace(/[\s\-_]/g, "");
  if (value.startsWith("SAPA")) value = value.slice(4);
  if (value.length !== TICKET_LENGTH) return null;
  for (const ch of value) {
    if (!TICKET_ALPHABET.includes(ch)) return null;
  }
  return `${TICKET_PREFIX}${value}`;
}
