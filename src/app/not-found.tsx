import Link from "next/link";
import { Page } from "@/components/Page";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <Page narrow>
      <h1 className="font-judul h1 mb-4">Halaman tidak ditemukan</h1>
      <p className="mb-8 prose-isi">
        Alamat yang Anda buka tidak ada, atau pengajuan itu tidak ditampilkan untuk umum.
      </p>
      <Link href="/" className={buttonClass("utama")}>
        Kembali ke Beranda
      </Link>
    </Page>
  );
}
