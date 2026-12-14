import type { Metadata } from "next";
import { CekStatusForm } from "@/components/CekStatusForm";
import { Page } from "@/components/Page";

export const metadata: Metadata = {
  title: "Cek Status",
  description: "Pantau perkembangan pengajuan Anda dengan kode tiket.",
};

export default function CekStatusPage() {
  return (
    <Page narrow>
      <h1 className="font-judul h1 mb-3">Cek status</h1>
      <p className="prose-isi mb-10">
        Masukkan kode tiket yang Anda terima setelah mengirim pengajuan untuk melihat
        perkembangannya.
      </p>
      <CekStatusForm siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""} />
    </Page>
  );
}
