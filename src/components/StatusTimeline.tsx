import { STATUS_LABEL, type SubmissionStatus } from "@/lib/status";
import { formatDateTime } from "@/lib/dates";

const dot: Record<SubmissionStatus, string> = {
  diterima: "bg-pagar",
  diproses: "bg-tanah",
  selesai: "bg-hijau-600",
  ditolak: "bg-merah",
};

export type TimelineEntry = {
  status: SubmissionStatus;
  note: string | null;
  createdAt: string;
};

/** Riwayat status (DESIGN.md 6.7): garis waktu vertikal, terbaru di atas. */
export function StatusTimeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="relative ml-2 border-l-2 border-garis">
      {entries.map((entry, index) => (
        <li key={`${entry.createdAt}-${index}`} className="relative pb-7 pl-6 last:pb-0">
          <span
            aria-hidden="true"
            className={`absolute -left-[9px] top-1.5 size-4 rounded-full border-2 border-krem ${dot[entry.status]}`}
          />
          <p className="text-base font-semibold">{STATUS_LABEL[entry.status]}</p>
          <p className="text-sm font-medium leading-normal text-tanah">{formatDateTime(entry.createdAt)}</p>
          {entry.note && <p className="prose-isi mt-2 whitespace-pre-line">{entry.note}</p>}
        </li>
      ))}
    </ol>
  );
}
