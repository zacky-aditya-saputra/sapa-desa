import type { Metadata } from "next";
import Link from "next/link";
import { AspirasiCard } from "@/components/AspirasiCard";
import { Page } from "@/components/Page";
import { buttonClass, fieldClass, labelClass } from "@/components/ui";
import {
  PAGE_SIZE,
  listCategories,
  listPublicSubmissions,
  type Category,
  type PublicSubmission,
} from "@/lib/public-data";
import { SUBMISSION_STATUSES, STATUS_LABEL, isSubmissionStatus } from "@/lib/status";

export const metadata: Metadata = {
  title: "Daftar Aspirasi",
  description: "Aspirasi warga Kelurahan Patemon yang diizinkan pengirimnya untuk ditampilkan.",
};

export const dynamic = "force-dynamic";

type Search = { kategori?: string; status?: string; halaman?: string };

function href(params: { kategori?: number; status?: string; halaman?: number }): string {
  const q = new URLSearchParams();
  if (params.kategori) q.set("kategori", String(params.kategori));
  if (params.status) q.set("status", params.status);
  if (params.halaman && params.halaman > 1) q.set("halaman", String(params.halaman));
  const s = q.toString();
  return s ? `/aspirasi?${s}` : "/aspirasi";
}

export default async function AspirasiPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const categoryId = Number(sp.kategori) > 0 ? Number(sp.kategori) : undefined;
  const status = isSubmissionStatus(sp.status) ? sp.status : undefined;
  const page = Math.max(1, Math.floor(Number(sp.halaman)) || 1);

  let categories: Category[] = [];
  let items: PublicSubmission[] = [];
  let total = 0;
  let failed = false;
  try {
    [categories, { items, total }] = await Promise.all([
      listCategories(),
      listPublicSubmissions({ categoryId, status, page }),
    ]);
  } catch {
    failed = true;
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(categoryId || status);

  return (
    <Page>
      <h1 className="font-judul h1 mb-3">Daftar aspirasi</h1>
      <p className="prose-isi mb-8">
        Pengajuan warga yang diizinkan pengirimnya untuk ditampilkan. Identitas pengirim tidak
        pernah ditampilkan.
      </p>

      <form method="get" action="/aspirasi" className="mb-10 flex flex-wrap items-end gap-4">
        <div className="min-w-[200px] flex-1 sm:max-w-[280px]">
          <label htmlFor="kategori" className={labelClass}>
            Kategori
          </label>
          <select id="kategori" name="kategori" defaultValue={categoryId ?? ""} className={fieldClass}>
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-[160px] flex-1 sm:max-w-[220px]">
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select id="status" name="status" defaultValue={status ?? ""} className={fieldClass}>
            <option value="">Semua status</option>
            {SUBMISSION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={buttonClass("utama")}>
          Terapkan
        </button>
        {filtered && (
          <Link href="/aspirasi" className="py-3 text-base font-semibold text-pagar underline underline-offset-4">
            Hapus filter
          </Link>
        )}
      </form>

      {failed ? (
        <p role="alert" className="rounded-kartu bg-merah-100 p-4 font-semibold text-merah">
          Daftar belum bisa dimuat. Silakan coba lagi beberapa saat lagi.
        </p>
      ) : items.length === 0 ? (
        <div className="max-w-[560px]">
          <p className="mb-6 text-base">
            {filtered
              ? "Tidak ada aspirasi yang cocok dengan filter ini."
              : "Belum ada aspirasi yang ditampilkan. Jadilah yang pertama menyampaikan."}
          </p>
          <Link href="/kirim" className={buttonClass("utama")}>
            Kirim Aspirasi
          </Link>
        </div>
      ) : (
        <>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.id}>
                <AspirasiCard item={item} />
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <nav aria-label="Halaman daftar" className="mt-12 flex items-center justify-between gap-4">
              {page > 1 ? (
                <Link
                  href={href({ kategori: categoryId, status, halaman: page - 1 })}
                  className={buttonClass("sekunder")}
                >
                  Sebelumnya
                </Link>
              ) : (
                <span />
              )}
              <p className="text-base font-medium">
                Halaman {page} dari {pages}
              </p>
              {page < pages ? (
                <Link
                  href={href({ kategori: categoryId, status, halaman: page + 1 })}
                  className={buttonClass("sekunder")}
                >
                  Berikutnya
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </>
      )}
    </Page>
  );
}
