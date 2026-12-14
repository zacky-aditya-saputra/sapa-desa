import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AspirasiCard } from "@/components/AspirasiCard";
import { FaqHashOpener } from "@/components/FaqHashOpener";
import { Reveal } from "@/components/Reveal";
import { buttonClass, containerClass, sectionSpacing } from "@/components/ui";
import { latestPublicSubmissions, type PublicSubmission } from "@/lib/public-data";
import { CONTACT } from "@/lib/site";

// Cuplikan aspirasi terbaru diambil dari database pada setiap kunjungan.
export const dynamic = "force-dynamic";

const STEPS = [
  {
    title: "Kirim pengajuan",
    text: "Pilih kategori, lalu ceritakan aspirasi, kritik, saran, atau pengaduan Anda. Lokasi dan foto bisa ditambahkan.",
  },
  {
    title: "Simpan kode tiket",
    text: "Setelah terkirim, Anda menerima kode tiket. Salin atau catat kode itu.",
  },
  {
    title: "Pantau status",
    text: "Masukkan kode tiket di halaman Cek Status untuk melihat perkembangan dan tanggapan.",
  },
];

// Draf FAQ (prd 5.7). Perlu ditinjau pihak kelurahan sebelum tayang resmi.
const FAQ: { id: string; q: string; a: string }[] = [
  {
    id: "apa-saja",
    q: "Apa saja yang bisa disampaikan?",
    a: "Aspirasi, kritik, saran, dan pengaduan tentang lingkungan dan pembangunan kelurahan. Semuanya lewat satu formulir, jadi Anda tidak perlu memilih jenisnya.",
  },
  {
    id: "anonim-identitas",
    q: "Apa beda mode anonim dan dengan identitas?",
    a: "Mode anonim tidak menyimpan data diri, sehingga perkembangan hanya bisa dicek lewat kode tiket. Mode identitas menyimpan nama dan nomor WhatsApp agar admin bisa memberi kabar. Pada mode anonim, isi tulisan, lokasi, dan foto tetap bisa membuat orang lain menebak pengirimnya.",
  },
  {
    id: "kode-tiket",
    q: "Bagaimana jika kode tiket hilang?",
    a: "Untuk pengajuan anonim, kode yang hilang tidak bisa dipulihkan. Untuk pengajuan dengan identitas, admin kelurahan bisa mencarinya berdasarkan nama atau nomor WhatsApp Anda.",
  },
  {
    id: "status",
    q: "Apa arti setiap status?",
    a: "Diterima: pengajuan sudah masuk. Diproses: sedang ditindaklanjuti. Selesai: tindak lanjut sudah dilakukan. Ditolak: tidak dapat ditindaklanjuti, disertai alasannya.",
  },
  {
    id: "disembunyikan",
    q: "Kapan pengajuan disembunyikan dari publik?",
    a: "Admin bisa menyembunyikan pengajuan yang berisi spam, kata kasar, fitnah, promosi, atau data pribadi orang lain. Pengirim tetap bisa mengeceknya lewat kode tiket.",
  },
  {
    id: "privasi",
    q: "Data apa yang disimpan dan siapa yang bisa melihatnya?",
    a: "Isi pengajuan, lokasi, dan foto disimpan untuk ditindaklanjuti admin kelurahan. Pada mode identitas, nama, nomor WhatsApp, email, dan alamat hanya bisa dilihat admin. Halaman publik hanya menampilkan pengajuan yang Anda izinkan, tanpa identitas, foto, dan titik lokasi. Aplikasi ini tidak menyimpan alamat IP atau data perangkat, meskipun penyedia hosting dapat mencatat lalu lintas di tingkat infrastruktur.",
  },
];

function ContactValue({ value, href }: { value: string; href?: string }) {
  if (!href || value.startsWith("[ISI")) return <>{value}</>;
  return (
    <a href={href} className="text-pagar underline underline-offset-4">
      {value}
    </a>
  );
}

export default async function BerandaPage() {
  let latest: PublicSubmission[] = [];
  try {
    latest = await latestPublicSubmissions(3);
  } catch (error) {
    // Beranda tetap tampil walaupun database sedang tidak bisa dihubungi.
    console.error("Gagal memuat aspirasi terbaru:", error);
  }

  return (
    <>
      <FaqHashOpener />

      <section
        id="beranda"
        className="relative flex min-h-[82svh] flex-col justify-end md:min-h-[min(88vh,760px)]"
      >
        <Image
          src="/images/latar-beranda.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-[50%_55%] md:object-[50%_45%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[220px] bg-[linear-gradient(to_bottom,rgba(45,49,38,0.70)_0%,rgba(45,49,38,0.62)_45%,rgba(45,49,38,0)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top,rgba(45,49,38,0.85)_0%,rgba(45,49,38,0.75)_40%,rgba(45,49,38,0)_75%)]"
        />
        <div className={`${containerClass} relative pb-10 pt-[88px] text-white md:pb-16`}>
          <h1 className="font-judul h1 mb-3 max-w-[18ch]">Sampaikan aspirasi untuk Patemon</h1>
          <p className="mb-6 max-w-[52ch]">
            Aspirasi, kritik, saran, dan pengaduan untuk Kelurahan Patemon. Tanpa akun, dan bisa
            tanpa nama.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/kirim" className={buttonClass("utama")}>
              Kirim Aspirasi
            </Link>
            <Link href="/cek-status" className={buttonClass("kaca")}>
              Cek Status
            </Link>
          </div>
        </div>
      </section>

      <Reveal id="cara-kerja" className={sectionSpacing}>
        <div className={containerClass}>
          <h2 className="font-judul h2 mb-8">Cara kerja</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <p aria-hidden="true" className="font-judul h1 mb-2 text-hijau-600">
                  {i + 1}
                </p>
                <h3 className="h3 mb-2">{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal id="anonim" className={sectionSpacing}>
        <div className={containerClass}>
          <h2 className="font-judul h2 mb-8">Anonim atau dengan identitas</h2>
          <div className="mb-8 grid gap-8 md:grid-cols-2 md:gap-0 md:divide-x md:divide-garis">
            <div className="md:pr-10">
              <h3 className="h3 mb-2">Anonim</h3>
              <p>
                Tidak ada data diri yang disimpan. Perkembangan hanya bisa dicek lewat kode tiket,
                jadi simpan kodenya baik-baik.
              </p>
            </div>
            <div className="md:pl-10">
              <h3 className="h3 mb-2">Dengan identitas</h3>
              <p>
                Isi nama dan nomor WhatsApp agar admin bisa memberi kabar. Identitas tidak pernah
                ditampilkan di halaman publik.
              </p>
            </div>
          </div>
          <Link href="/kirim" className={buttonClass("utama")}>
            Kirim Aspirasi
          </Link>
        </div>
      </Reveal>

      {latest.length > 0 && (
        <Reveal id="aspirasi-terbaru" className={sectionSpacing}>
          <div className={containerClass}>
            <h2 className="font-judul h2 mb-8">Aspirasi terbaru</h2>
            <ul className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latest.map((item) => (
                <li key={item.id}>
                  <AspirasiCard item={item} />
                </li>
              ))}
            </ul>
            <Link href="/aspirasi" className="font-semibold text-pagar underline underline-offset-4">
              Lihat semua aspirasi
            </Link>
          </div>
        </Reveal>
      )}

      <Reveal id="panduan" className={sectionSpacing}>
        <div className={`${containerClass} grid gap-8 lg:grid-cols-3 lg:gap-12`}>
          <div className="self-start lg:sticky lg:top-[96px]">
            <h2 className="font-judul h2 mb-3">Panduan dan FAQ</h2>
            <p>Jawaban singkat untuk pertanyaan yang sering muncul.</p>
          </div>
          <div className="lg:col-span-2">
            {FAQ.map((item) => (
              <details key={item.id} id={item.id} className="scroll-mt-[88px] border-b border-garis">
                <summary className="flex min-h-14 items-center justify-between gap-4 py-3 font-semibold">
                  {item.q}
                  <Plus size={20} strokeWidth={1.75} aria-hidden="true" className="ikon-tambah shrink-0" />
                </summary>
                <p className="prose-isi pb-5">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal id="kontak" className={`border-y border-garis bg-surface ${sectionSpacing}`}>
        <div className={containerClass}>
          <h2 className="font-judul h2 mb-8">Kontak</h2>
          <dl className="grid gap-6 md:grid-cols-2">
            <div>
              <dt className="font-semibold">Alamat kantor</dt>
              <dd>{CONTACT.address}</dd>
            </div>
            <div>
              <dt className="font-semibold">Jam layanan</dt>
              <dd>{CONTACT.hours}</dd>
            </div>
            <div>
              <dt className="font-semibold">Telepon / WhatsApp</dt>
              <dd>
                <ContactValue value={CONTACT.phone} href={`tel:${CONTACT.phone}`} />
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Email</dt>
              <dd>
                <ContactValue value={CONTACT.email} href={`mailto:${CONTACT.email}`} />
              </dd>
            </div>
          </dl>
        </div>
      </Reveal>
    </>
  );
}
