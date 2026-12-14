import { describe, expect, it } from "vitest";
import { detectPhoto, preparePhoto, sanitizeJpeg, webpHasMetadata } from "./photo";

// JPEG minimal: SOI, APP0, APP1 (EXIF palsu), SOS + data, EOI.
function jpegWithExif(): Uint8Array {
  const app0 = [0xff, 0xe0, 0x00, 0x04, 0x4a, 0x46];
  const exif = [0xff, 0xe1, 0x00, 0x0a, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, 0x47, 0x50];
  const sos = [0xff, 0xda, 0x00, 0x04, 0x01, 0x02, 0x11, 0x22, 0x33, 0xff, 0xd9];
  return Uint8Array.from([0xff, 0xd8, ...app0, ...exif, ...sos]);
}

describe("foto", () => {
  it("mengenali JPEG dan WebP, menolak yang lain", () => {
    expect(detectPhoto(jpegWithExif())?.mime).toBe("image/jpeg");
    const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 xxxx");
    expect(detectPhoto(webp)?.mime).toBe("image/webp");
    expect(detectPhoto(new TextEncoder().encode("GIF89a......."))).toBeNull();
    expect(detectPhoto(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBeNull(); // PNG mentah ditolak
  });

  it("membuang segmen EXIF dari JPEG", () => {
    const before = jpegWithExif();
    expect(Buffer.from(before).includes(Buffer.from("Exif"))).toBe(true);
    const after = sanitizeJpeg(before)!;
    expect(Buffer.from(after).includes(Buffer.from("Exif"))).toBe(false);
    expect(after[0]).toBe(0xff);
    expect(after[1]).toBe(0xd8);
    // data gambar (SOS) tetap ada
    expect(Buffer.from(after).includes(Buffer.from([0xff, 0xda]))).toBe(true);
    expect(after[after.length - 1]).toBe(0xd9);
  });

  it("menolak JPEG rusak", () => {
    expect(sanitizeJpeg(Uint8Array.from([0xff, 0xd8, 0x00, 0x00]))).toBeNull();
  });

  it("menolak WebP yang membawa EXIF", () => {
    const enc = new TextEncoder();
    const chunk = (id: string, size: number) => {
      const out = new Uint8Array(8 + size + (size % 2));
      out.set(enc.encode(id), 0);
      out[4] = size;
      return out;
    };
    const header = enc.encode("RIFF\0\0\0\0WEBP");
    const withExif = Uint8Array.from([...header, ...chunk("VP8 ", 4), ...chunk("EXIF", 4)]);
    const clean = Uint8Array.from([...header, ...chunk("VP8 ", 4)]);
    expect(webpHasMetadata(withExif)).toBe(true);
    expect(webpHasMetadata(clean)).toBe(false);
    expect(preparePhoto(withExif)).toBeNull();
    expect(preparePhoto(clean)?.kind.mime).toBe("image/webp");
  });
});
