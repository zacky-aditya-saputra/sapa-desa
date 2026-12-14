// Kelas gaya bersama (DESIGN.md bagian 6).
export type ButtonVariant = "utama" | "kaca" | "sekunder" | "bahaya";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold leading-none transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  utama: "bg-hijau-600 text-white hover:bg-hijau-700 active:bg-hijau-900",
  kaca: "border border-white/45 bg-[rgba(45,49,38,0.40)] text-white backdrop-blur-[12px] hover:bg-[rgba(45,49,38,0.55)] active:bg-[rgba(45,49,38,0.65)]",
  sekunder:
    "border-[1.5px] border-hijau-600 bg-transparent text-hijau-900 hover:bg-hijau-100 active:bg-garis",
  bahaya: "bg-merah text-white hover:brightness-90 active:brightness-75",
};

export function buttonClass(variant: ButtonVariant = "utama", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

export const fieldClass =
  "block min-h-12 w-full rounded-isian border-[1.5px] border-garis-input bg-surface px-4 py-2.5 text-base text-hijau-900 placeholder:text-tanah/70 focus-visible:border-pagar aria-[invalid=true]:border-merah";

export const labelClass = "mb-1 block text-base font-semibold text-hijau-900";
export const hintClass = "mb-2 block text-sm font-medium leading-normal text-tanah";

export const containerClass = "mx-auto w-full max-w-isi px-5 sm:px-8";
export const sectionSpacing = "py-16 md:py-24";
