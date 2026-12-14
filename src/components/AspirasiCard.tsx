import Link from "next/link";
import { StatusChip } from "./StatusChip";
import { formatDate } from "@/lib/dates";
import type { PublicSubmission } from "@/lib/public-data";

export function rtRw(item: { rt: string | null; rw: string | null }): string | null {
  const parts: string[] = [];
  if (item.rt) parts.push(`RT ${item.rt.padStart(2, "0")}`);
  if (item.rw) parts.push(`RW ${item.rw.padStart(2, "0")}`);
  return parts.length ? parts.join("/") : null;
}

/** Kartu aspirasi (DESIGN.md 6.3): kategori sebagai teks keterangan, bukan chip. */
export function AspirasiCard({ item }: { item: PublicSubmission }) {
  const place = rtRw(item);
  return (
    <Link
      href={`/aspirasi/${item.id}`}
      className="group flex h-full flex-col gap-3 rounded-kartu border border-garis bg-surface p-5 text-hijau-900 transition-colors duration-150 hover:border-garis-input md:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium leading-normal text-tanah">{item.category}</span>
        <StatusChip status={item.status} />
      </div>
      <h3 className="h3 group-hover:underline group-hover:underline-offset-4">{item.title}</h3>
      <p className="line-clamp-3 text-base leading-relaxed">{item.body}</p>
      <p className="mt-auto pt-1 text-sm font-medium leading-normal text-tanah">
        {place ? `${place} · ` : ""}
        {formatDate(item.createdAt)}
      </p>
    </Link>
  );
}
