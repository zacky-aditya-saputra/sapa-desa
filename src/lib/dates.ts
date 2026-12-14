// prd 6.5: tanggal dan waktu dalam WIB, bahasa Indonesia.
const TZ = "Asia/Jakarta";

export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TZ,
  }).format(new Date(value));
}

export function formatDateTime(value: string | Date): string {
  const text = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: TZ,
  }).format(new Date(value));
  return `${text.replace(/\./g, ":").replace(" pukul ", ", ")} WIB`;
}

/** Bagian tanggal YYYYMMDD dalam WIB, untuk nama berkas ekspor. */
export function compactDate(value: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TZ,
  }).format(value);
  return parts.replace(/-/g, "");
}
