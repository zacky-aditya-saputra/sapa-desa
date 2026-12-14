// Pengolahan foto di browser (prd 5.3): digambar ulang di <canvas> lalu diekspor ulang sebagai
// JPEG. Langkah ini membuang EXIF (termasuk koordinat GPS dan tipe perangkat) sebelum diunggah.
import { MAX_PHOTO_BYTES } from "./site";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIDE = 2000;
// Batas hasil olahan. Di bawah batas isi permintaan platform hosting (sekitar 4,5 MB).
const TARGET_BYTES = 3_500_000;

export type PhotoResult =
  | { ok: true; blob: Blob; previewUrl: string }
  | { ok: false; message: string };

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // jatuh ke <img>
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

export async function processPhoto(file: File): Promise<PhotoResult> {
  if (!ALLOWED.includes(file.type)) {
    return { ok: false, message: "Foto harus berformat JPEG, PNG, atau WebP." };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { ok: false, message: "Foto maksimal 5 MB. Pilih foto yang lebih kecil." };
  }

  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    bitmap = await loadBitmap(file);
  } catch {
    return { ok: false, message: "Foto tidak bisa dibuka. Coba foto lain." };
  }

  const width = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
  const height = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return { ok: false, message: "Browser Anda tidak bisa memproses foto ini." };
  ctx.fillStyle = "#ffffff"; // latar putih untuk PNG transparan
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if ("close" in bitmap) bitmap.close();

  let blob: Blob | null = null;
  for (const quality of [0.85, 0.75, 0.65, 0.55, 0.45]) {
    blob = await toBlob(canvas, quality);
    if (blob && blob.size <= TARGET_BYTES) break;
  }
  if (!blob) return { ok: false, message: "Foto gagal diproses. Coba foto lain." };
  if (blob.size > MAX_PHOTO_BYTES) {
    return { ok: false, message: "Foto masih terlalu besar setelah dikecilkan. Pilih foto lain." };
  }
  return { ok: true, blob, previewUrl: URL.createObjectURL(blob) };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}
