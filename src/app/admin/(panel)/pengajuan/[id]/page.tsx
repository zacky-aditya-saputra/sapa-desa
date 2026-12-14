import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { AdminHideForm } from "@/components/AdminHideForm";
import { AdminMapLoader } from "@/components/AdminMapLoader";
import { AdminStatusForm } from "@/components/AdminStatusForm";
import { rtRw } from "@/components/AspirasiCard";
import { StatusChip } from "@/components/StatusChip";
import { StatusTimeline } from "@/components/StatusTimeline";
import { buttonClass } from "@/components/ui";
import { getAdminDetail } from "@/lib/admin-data";
import { formatDateTime } from "@/lib/dates";
import { HIDE_REASON_LABEL, isHideReason } from "@/lib/status";
import { buildWhatsappLink, buildWhatsappMessage } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Detail Pengajuan" };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
      <dt className="text-sm font-semibold text-tanah">{label}</dt>
      <dd className="min-w-0 break-words text-base">{children}</dd>
    </div>
  );
}

export default async function DetailPengajuanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getAdminDetail(id);
  if (!item) notFound();

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const lastNote = item.history.find((h) => h.note)?.note ?? null;
  const waLink = item.identity
    ? buildWhatsappLink(
        item.identity.whatsapp,
        buildWhatsappMessage({
          name: item.identity.name,
          ticketCode: item.ticketCode,
          title: item.title,
          status: item.status,
          response: lastNote,
          checkStatusUrl: `${siteUrl}/cek-status`,
        }),
      )
    : null;
  const place = rtRw(item);
  const reason = isHideReason(item.hiddenReason) ? HIDE_REASON_LABEL[item.hiddenReason] : null;

  return (
    <div className="space-y-10">
      <p>
        <Link href="/admin" className="py-3 text-base font-semibold text-pagar underline underline-offset-4">
          Kembali ke daftar pengajuan
        </Link>
      </p>

      <div>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <StatusChip status={item.status} />
          <span className="text-base font-semibold">{item.ticketCode}</span>
        </div>
        <h1 className="font-judul h1">{item.title}</h1>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section aria-labelledby="isi-judul">
            <h2 id="isi-judul" className="h3 mb-2">
              Isi pengajuan
            </h2>
            <dl className="divide-y divide-garis border-y border-garis">
              <Row label="Dikirim">{formatDateTime(item.createdAt)}</Row>
              <Row label="Kategori">{item.category}</Row>
              <Row label="Isi">
                <span className="whitespace-pre-line">{item.body}</span>
              </Row>
              <Row label="RT/RW">{place ?? "Tidak diisi"}</Row>
              <Row label="Tampil publik">
                {item.isPublic ? "Pengirim mengizinkan" : "Pengirim tidak mengizinkan"}
                {item.isHidden && (
                  <span className="mt-1 block font-semibold text-merah">
                    Disembunyikan{reason ? `: ${reason}` : ""}
                    {item.hiddenNote ? ` (${item.hiddenNote})` : ""}
                  </span>
                )}
              </Row>
            </dl>
          </section>

          <section aria-labelledby="lokasi-judul">
            <h2 id="lokasi-judul" className="h3 mb-3">
              Lokasi
            </h2>
            {item.latitude !== null && item.longitude !== null ? (
              <>
                <AdminMapLoader lat={item.latitude} lng={item.longitude} />
                <p className="mt-2 text-sm font-medium leading-normal text-tanah">
                  {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)} ·{" "}
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=18/${item.latitude}/${item.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-pagar underline underline-offset-4"
                  >
                    Buka di OpenStreetMap
                  </a>
                </p>
              </>
            ) : (
              <p className="text-base">Titik lokasi tidak diisi.</p>
            )}
          </section>

          <section aria-labelledby="foto-judul">
            <h2 id="foto-judul" className="h3 mb-3">
              Foto
            </h2>
            {item.photos.length ? (
              <div className="flex flex-wrap gap-4">
                {item.photos.map((photo) => (
                  <a key={photo.id} href={`/admin/foto/${photo.id}`} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/admin/foto/${photo.id}`} alt="Foto lampiran pengajuan" className="max-h-80 rounded-kartu border border-garis object-contain" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-base">Tidak ada foto.</p>
            )}
          </section>

          <section aria-labelledby="pelapor-judul">
            <h2 id="pelapor-judul" className="h3 mb-2">
              Pelapor
            </h2>
            {item.identity ? (
              <>
                <dl className="divide-y divide-garis border-y border-garis">
                  <Row label="Nama">{item.identity.name}</Row>
                  <Row label="No. WhatsApp">{item.identity.whatsapp}</Row>
                  <Row label="Email">{item.identity.email ?? "Tidak diisi"}</Row>
                  <Row label="Alamat">{item.identity.address ?? "Tidak diisi"}</Row>
                </dl>
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${buttonClass("utama")} mt-5`}
                  >
                    <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
                    Kirim kabar via WhatsApp
                  </a>
                )}
                <p className="mt-2 text-sm font-medium leading-normal text-tanah">
                  Pesan disusun dari status dan tanggapan terakhir. Simpan perubahan status dulu bila ingin pesannya ikut diperbarui.
                </p>
              </>
            ) : (
              <p className="text-base">Pengirim anonim. Tidak ada data diri yang tersimpan.</p>
            )}
          </section>
        </div>

        <aside className="space-y-10">
          <section aria-labelledby="ubah-judul" className="rounded-kartu border border-garis bg-surface p-5">
            <h2 id="ubah-judul" className="h3 mb-4">
              Ubah status
            </h2>
            <AdminStatusForm id={item.id} current={item.status} />
          </section>

          <section aria-labelledby="sembunyi-judul" className="rounded-kartu border border-garis bg-surface p-5">
            <h2 id="sembunyi-judul" className="h3 mb-3">
              Tampilan publik
            </h2>
            {item.isPublic ? (
              <>
                {item.isHidden && (
                  <p className="mb-4 text-base">Pengajuan ini sedang disembunyikan{reason ? ` (${reason})` : ""}.</p>
                )}
                <AdminHideForm id={item.id} hidden={item.isHidden} />
              </>
            ) : (
              <p className="text-base">Pengirim tidak mengizinkan pengajuan ini tampil di publik, jadi tidak ada yang perlu disembunyikan.</p>
            )}
          </section>

          <section aria-labelledby="riwayat-judul">
            <h2 id="riwayat-judul" className="h3 mb-5">
              Riwayat status
            </h2>
            <StatusTimeline entries={item.history} />
          </section>
        </aside>
      </div>
    </div>
  );
}
