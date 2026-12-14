import Link from "next/link";
import { ExportButton } from "@/components/ExportButton";
import { StatusChip } from "@/components/StatusChip";
import { buttonClass, fieldClass, labelClass } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";
import {
  ADMIN_PAGE_SIZE,
  countByStatus,
  filtersToQuery,
  listAdminSubmissions,
  parseAdminFilters,
} from "@/lib/admin-data";
import { formatDate } from "@/lib/dates";
import { listCategories } from "@/lib/public-data";
import { STATUS_LABEL, SUBMISSION_STATUSES } from "@/lib/status";

export const dynamic = "force-dynamic";

type Search = Record<string, string | string[] | undefined>;

function yesNo(value: boolean | undefined): string {
  return value === undefined ? "" : value ? "ya" : "tidak";
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const { page, ...filters } = parseAdminFilters(await searchParams);
  const [{ rows, total }, counts, categories] = await Promise.all([
    listAdminSubmissions(filters, page),
    countByStatus(),
    listCategories(),
  ]);

  const activeQuery = filtersToQuery(filters);
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const pageHref = (halaman: number) => {
    const q = filtersToQuery({ ...filters, page: halaman });
    return q ? `/admin?${q}` : "/admin";
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-judul h2">Daftar pengajuan</h1>
        <ExportButton href={activeQuery ? `/admin/unduh?${activeQuery}` : "/admin/unduh"} />
      </div>

      <dl className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {SUBMISSION_STATUSES.map((s) => (
          <div key={s} className="rounded-kartu border border-garis bg-surface p-4">
            <dt className="text-sm font-medium text-tanah">{STATUS_LABEL[s]}</dt>
            <dd className="h3 tabular-nums">{counts[s]}</dd>
          </div>
        ))}
      </dl>

      {/* key memaksa isian kembali ke nilai filter aktif setelah navigasi. */}
      <form
        key={activeQuery}
        method="get"
        action="/admin"
        className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="q" className={labelClass}>
            Cari
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filters.q ?? ""}
            placeholder="Kode tiket, judul, nama pelapor, atau No. WA"
            className={fieldClass}
          />
        </div>
        <div>
          <label htmlFor="status" className={labelClass}>Status</label>
          <select id="status" name="status" defaultValue={filters.status ?? ""} className={fieldClass}>
            <option value="">Semua status</option>
            {SUBMISSION_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="kategori" className={labelClass}>Kategori</label>
          <select id="kategori" name="kategori" defaultValue={filters.categoryId ?? ""} className={fieldClass}>
            <option value="">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="dari" className={labelClass}>Dari tanggal</label>
          <input id="dari" name="dari" type="date" defaultValue={filters.from ?? ""} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="sampai" className={labelClass}>Sampai tanggal</label>
          <input id="sampai" name="sampai" type="date" defaultValue={filters.to ?? ""} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="mode" className={labelClass}>Mode</label>
          <select id="mode" name="mode" defaultValue={filters.mode ?? ""} className={fieldClass}>
            <option value="">Semua mode</option>
            <option value="anonim">Anonim</option>
            <option value="identitas">Dengan identitas</option>
          </select>
        </div>
        <div>
          <label htmlFor="publik" className={labelClass}>Tampil publik</label>
          <select id="publik" name="publik" defaultValue={yesNo(filters.isPublic)} className={fieldClass}>
            <option value="">Semua</option>
            <option value="ya">Ya</option>
            <option value="tidak">Tidak</option>
          </select>
        </div>
        <div>
          <label htmlFor="sembunyi" className={labelClass}>Disembunyikan</label>
          <select id="sembunyi" name="sembunyi" defaultValue={yesNo(filters.isHidden)} className={fieldClass}>
            <option value="">Semua</option>
            <option value="ya">Ya</option>
            <option value="tidak">Tidak</option>
          </select>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <button type="submit" className={buttonClass("utama")}>Terapkan</button>
          {activeQuery && (
            <Link href="/admin" className="py-3 font-semibold text-pagar underline underline-offset-4">
              Hapus filter
            </Link>
          )}
        </div>
      </form>

      <p className="mb-3 text-sm font-medium text-tanah">{total} pengajuan</p>

      {rows.length === 0 ? (
        <p>{activeQuery ? "Tidak ada pengajuan yang cocok dengan filter ini." : "Belum ada pengajuan."}</p>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-kartu border border-garis bg-surface md:block">
            <table className="w-full text-left text-[15px]">
              <thead>
                <tr className="border-b border-garis">
                  {["Kode tiket", "Tanggal", "Kategori", "Judul", "Mode", "Status", "Publik", "Disembunyikan"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-garis last:border-b-0 hover:bg-hijau-100">
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums">{r.ticketCode}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDate(r.createdAt)}</td>
                    <td className="px-4 py-3">{r.category}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/pengajuan/${r.id}`} className="font-semibold text-pagar underline underline-offset-4">
                        {r.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{r.anonymous ? "Anonim" : "Identitas"}</td>
                    <td className="px-4 py-3"><StatusChip status={r.status} /></td>
                    <td className="px-4 py-3">{r.isPublic ? "Ya" : "Tidak"}</td>
                    <td className="px-4 py-3">{r.isHidden ? "Ya" : "Tidak"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/pengajuan/${r.id}`} className="block rounded-kartu border border-garis bg-surface p-4">
                  <span className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium tabular-nums text-tanah">{r.ticketCode}</span>
                    <StatusChip status={r.status} />
                  </span>
                  <span className="block font-semibold">{r.title}</span>
                  <span className="block text-sm font-medium text-tanah">
                    {r.category} · {formatDate(r.createdAt)}
                  </span>
                  <span className="block text-sm font-medium text-tanah">
                    {r.anonymous ? "Anonim" : "Dengan identitas"} · {r.isPublic ? "Publik" : "Tidak publik"}
                    {r.isHidden ? " · Disembunyikan" : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {pages > 1 && (
        <nav aria-label="Halaman daftar" className="mt-8 flex items-center justify-between gap-4">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className={buttonClass("sekunder")}>Sebelumnya</Link>
          ) : (
            <span />
          )}
          <p className="font-medium">Halaman {page} dari {pages}</p>
          {page < pages ? (
            <Link href={pageHref(page + 1)} className={buttonClass("sekunder")}>Berikutnya</Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
