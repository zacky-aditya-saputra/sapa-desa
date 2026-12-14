import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { rtRw } from "@/components/AspirasiCard";
import { Page } from "@/components/Page";
import { StatusChip } from "@/components/StatusChip";
import { StatusTimeline } from "@/components/StatusTimeline";
import { buttonClass } from "@/components/ui";
import { formatDate } from "@/lib/dates";
import { getPublicSubmission } from "@/lib/public-data";

export const metadata: Metadata = { title: "Detail aspirasi" };
export const dynamic = "force-dynamic";

export default async function DetailAspirasiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let item;
  try {
    item = await getPublicSubmission(id);
  } catch {
    item = null;
  }
  // Tidak ada, tidak diizinkan tampil, atau disembunyikan: 404 yang sama (prd 5.6).
  if (!item) notFound();

  const place = rtRw(item);
  const lastResponse = item.history.find((h) => h.note)?.note ?? null;

  return (
    <Page narrow>
      <p className="mb-6">
        <Link href="/aspirasi" className="py-3 text-base font-semibold text-pagar underline underline-offset-4">
          Kembali ke daftar aspirasi
        </Link>
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusChip status={item.status} />
        <span className="text-sm font-medium leading-normal text-tanah">{item.category}</span>
      </div>
      <h1 className="font-judul h1 mb-3">{item.title}</h1>
      <p className="mb-8 text-sm font-medium leading-normal text-tanah">
        {place ? `${place} · ` : ""}
        {formatDate(item.createdAt)}
      </p>

      <p className="prose-isi mb-10 whitespace-pre-line">{item.body}</p>

      {lastResponse && (
        <div className="mb-10 rounded-kartu border border-garis bg-surface p-5">
          <p className="mb-1 text-base font-semibold">Tanggapan kelurahan</p>
          <p className="prose-isi whitespace-pre-line">{lastResponse}</p>
        </div>
      )}

      <h2 className="h3 mb-5">Riwayat status</h2>
      <StatusTimeline entries={item.history} />

      <div className="mt-12">
        <Link href="/kirim" className={buttonClass("utama")}>
          Kirim Aspirasi
        </Link>
      </div>
    </Page>
  );
}
