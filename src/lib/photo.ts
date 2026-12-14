// Pemeriksaan dan pembersihan foto di server (prd 4.3, 5.3, 6.4).
// Browser sudah menggambar ulang foto di <canvas> sehingga EXIF hilang. Server tetap
// memeriksa ulang, karena klien tidak bisa dipercaya.

export type PhotoKind = { mime: "image/jpeg" | "image/webp"; ext: "jpg" | "webp" };

export function detectPhoto(buf: Uint8Array): PhotoKind | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (
    buf.length > 12 &&
    ascii(buf, 0, 4) === "RIFF" &&
    ascii(buf, 8, 12) === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

function ascii(buf: Uint8Array, from: number, to: number): string {
  let out = "";
  for (let i = from; i < to; i++) out += String.fromCharCode(buf[i]);
  return out;
}

/**
 * Membuang segmen metadata JPEG (EXIF, XMP, IPTC, komentar). Hanya JFIF (APP0) dan
 * Adobe (APP14, dibutuhkan untuk warna) yang dipertahankan.
 * Mengembalikan null bila berkas rusak.
 */
export function sanitizeJpeg(buf: Uint8Array): Uint8Array | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  const out: number[] = [0xff, 0xd8];
  let i = 2;

  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    while (buf[i] === 0xff && i < buf.length) i++; // padding 0xFF
    const marker = buf[i];
    i++;

    // Penanda tanpa panjang.
    if (marker === 0xd9) {
      out.push(0xff, 0xd9);
      return Uint8Array.from(out);
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      out.push(0xff, marker);
      continue;
    }

    if (i + 2 > buf.length) return null;
    const length = (buf[i] << 8) | buf[i + 1];
    if (length < 2 || i + length > buf.length) return null;

    if (marker === 0xda) {
      // Start of scan: sisanya data gambar, salin apa adanya.
      out.push(0xff, marker);
      for (let k = i; k < buf.length; k++) out.push(buf[k]);
      return Uint8Array.from(out);
    }

    const drop =
      (marker >= 0xe1 && marker <= 0xed) || marker === 0xef || marker === 0xfe;
    if (!drop) {
      out.push(0xff, marker);
      for (let k = i; k < i + length; k++) out.push(buf[k]);
    }
    i += length;
  }
  return null;
}

/** WebP dari <canvas> tidak membawa metadata. Bila ada chunk EXIF/XMP, tolak. */
export function webpHasMetadata(buf: Uint8Array): boolean {
  let i = 12;
  while (i + 8 <= buf.length) {
    const id = ascii(buf, i, i + 4);
    const size =
      buf[i + 4] | (buf[i + 5] << 8) | (buf[i + 6] << 16) | (buf[i + 7] << 24);
    if (id === "EXIF" || id === "XMP ") return true;
    i += 8 + size + (size % 2);
  }
  return false;
}

/** Mengembalikan foto yang aman disimpan, atau null bila harus ditolak. */
export function preparePhoto(
  buf: Uint8Array,
): { data: Uint8Array; kind: PhotoKind } | null {
  const kind = detectPhoto(buf);
  if (!kind) return null;
  if (kind.mime === "image/jpeg") {
    const clean = sanitizeJpeg(buf);
    return clean ? { data: clean, kind } : null;
  }
  return webpHasMetadata(buf) ? null : { data: buf, kind };
}
