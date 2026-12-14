export const SUBMISSION_STATUSES = [
  "diterima",
  "diproses",
  "selesai",
  "ditolak",
] as const;

export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const STATUS_LABEL: Record<SubmissionStatus, string> = {
  diterima: "Diterima",
  diproses: "Diproses",
  selesai: "Selesai",
  ditolak: "Ditolak",
};

export function isSubmissionStatus(value: unknown): value is SubmissionStatus {
  return (
    typeof value === "string" &&
    (SUBMISSION_STATUSES as readonly string[]).includes(value)
  );
}

export const HIDE_REASONS = [
  "spam",
  "kata_kasar",
  "fitnah",
  "promosi",
  "data_pribadi",
  "lainnya",
] as const;

export type HideReason = (typeof HIDE_REASONS)[number];

export const HIDE_REASON_LABEL: Record<HideReason, string> = {
  spam: "Spam",
  kata_kasar: "Kata kasar",
  fitnah: "Fitnah",
  promosi: "Promosi",
  data_pribadi: "Memuat data pribadi orang lain",
  lainnya: "Lainnya",
};

export function isHideReason(value: unknown): value is HideReason {
  return (
    typeof value === "string" &&
    (HIDE_REASONS as readonly string[]).includes(value)
  );
}
