import type { Metadata } from "next";
import { FormAspirasi } from "@/components/FormAspirasi";
import { Page } from "@/components/Page";
import { listCategories, type Category } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Kirim Aspirasi",
  description: "Kirim aspirasi, kritik, saran, atau pengaduan untuk Kelurahan Patemon.",
};

export const dynamic = "force-dynamic";

// Koordinat pusat peta diisi lewat variabel lingkungan (prd 5.3, 7.1).
// Bila belum diisi, peta dibuka di pusat Kota Semarang sebagai titik awal sementara.
function mapCenter() {
  const lat = Number(process.env.NEXT_PUBLIC_MAP_CENTER_LAT);
  const lng = Number(process.env.NEXT_PUBLIC_MAP_CENTER_LNG);
  const zoom = Number(process.env.NEXT_PUBLIC_MAP_DEFAULT_ZOOM);
  return {
    center: Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0
      ? { lat, lng }
      : { lat: -6.9932, lng: 110.4203 },
    zoom: Number.isFinite(zoom) && zoom > 0 ? zoom : 15,
  };
}

export default async function KirimPage() {
  let categories: Category[] = [];
  let failed = false;
  try {
    categories = await listCategories();
  } catch (error) {
    console.error("Gagal memuat kategori:", error);
    failed = true;
  }
  const { center, zoom } = mapCenter();

  return (
    <Page narrow>
      <h1 className="font-judul h1 mb-3">Kirim aspirasi</h1>
      <p className="prose-isi mb-10">
        Aspirasi, kritik, saran, atau pengaduan, semuanya lewat formulir ini. Isian bertanda *
        wajib diisi, dan Anda tidak perlu membuat akun.
      </p>
      {failed || categories.length === 0 ? (
        <p role="alert" className="rounded-kartu bg-merah-100 p-4 font-semibold text-merah">
          Formulir belum bisa dimuat. Silakan coba lagi beberapa saat lagi.
        </p>
      ) : (
        <FormAspirasi
          categories={categories}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          center={center}
          zoom={zoom}
        />
      )}
    </Page>
  );
}
