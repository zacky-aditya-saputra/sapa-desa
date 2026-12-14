import { Check, Clock, Inbox, X } from "lucide-react";
import { STATUS_LABEL, type SubmissionStatus } from "@/lib/status";

// DESIGN.md bagian 3.4 dan 6.6: warna tidak pernah satu-satunya penanda.
const styles: Record<SubmissionStatus, string> = {
  diterima: "bg-langit-100 text-pagar",
  diproses: "bg-senja-100 text-hijau-900",
  selesai: "bg-hijau-100 text-hijau-900",
  ditolak: "bg-merah-100 text-merah",
};

const icons: Record<SubmissionStatus, typeof Check> = {
  diterima: Inbox,
  diproses: Clock,
  selesai: Check,
  ditolak: X,
};

export function StatusChip({ status }: { status: SubmissionStatus }) {
  const Icon = icons[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-chip px-2.5 py-1 text-sm font-semibold leading-normal ${styles[status]}`}
    >
      <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}
