import type { ReactNode } from "react";
import { containerClass } from "./ui";

/** Pembungkus halaman selain Beranda: memberi jarak setinggi navbar tetap (72px). */
export function Page({
  children,
  narrow = false,
  className = "",
}: {
  children: ReactNode;
  narrow?: boolean;
  className?: string;
}) {
  return (
    <div className="pt-[72px]">
      <div className={`${containerClass} py-10 md:py-16 ${className}`}>
        {narrow ? <div className="max-w-[640px]">{children}</div> : children}
      </div>
    </div>
  );
}
