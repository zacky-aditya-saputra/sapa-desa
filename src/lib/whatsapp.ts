import type { SubmissionStatus } from "./status";

/**
 * Menormalkan nomor WhatsApp ke format internasional tanpa plus (prd 4.7):
 * 08xx -> 628xx, +628xx -> 628xx, spasi dan tanda hubung dihapus.
 */
export function normalizeWhatsapp(input: string): string {
  let digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  digits = digits.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  return digits;
}

/** Total 10-15 digit setelah dinormalisasi, diawali 628 (prd 5.3). */
export function isValidWhatsapp(normalized: string): boolean {
  return /^628\d{7,12}$/.test(normalized);
}

type MessageInput = {
  name: string;
  ticketCode: string;
  title: string;
  status: SubmissionStatus;
  response: string | null;
  checkStatusUrl: string;
};

/** Templat pesan dari prd 4.7. Baris {tanggapan} dihapus bila kosong. */
export function buildWhatsappMessage(input: MessageInput): string {
  const { name, ticketCode, title, status, checkStatusUrl } = input;
  const response = (input.response ?? "").trim();
  const blocks: string[] = [];

  switch (status) {
    case "diterima":
      blocks.push(
        `Halo ${name}, pengajuan Anda di SAPA Desa Kelurahan Patemon sudah kami terima.`,
        `Kode tiket: ${ticketCode}\nJudul: ${title}`,
        `Simpan kode tiket ini untuk mengecek perkembangannya di ${checkStatusUrl}.`,
      );
      break;
    case "diproses":
      blocks.push(
        `Halo ${name}, pengajuan Anda dengan kode ${ticketCode} sedang kami tindak lanjuti.`,
      );
      if (response) blocks.push(response);
      blocks.push(`Perkembangan berikutnya bisa dicek di ${checkStatusUrl}.`);
      break;
    case "selesai":
      blocks.push(
        `Halo ${name}, pengajuan Anda dengan kode ${ticketCode} sudah selesai ditindaklanjuti.`,
      );
      if (response) blocks.push(response);
      blocks.push("Terima kasih sudah ikut membangun Kelurahan Patemon.");
      break;
    case "ditolak":
      blocks.push(
        `Halo ${name}, pengajuan Anda dengan kode ${ticketCode} tidak dapat kami tindak lanjuti.`,
      );
      if (response) blocks.push(`Alasan: ${response}`);
      blocks.push(
        "Jika ada pertanyaan, silakan hubungi kantor Kelurahan Patemon.",
      );
      break;
  }

  return blocks.join("\n\n");
}

export function buildWhatsappLink(whatsapp: string, message: string): string {
  return `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
}
