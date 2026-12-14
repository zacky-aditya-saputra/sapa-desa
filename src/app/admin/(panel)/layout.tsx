import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { logout } from "../masuk/actions";
import { containerClass } from "@/components/ui";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: { default: "Panel Admin", template: "%s · Panel Admin" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <div className="mt-[72px] border-b border-garis bg-surface">
        <div className={`${containerClass} flex flex-wrap items-center justify-between gap-3 py-3`}>
          <Link href="/admin" className="text-base font-semibold text-hijau-900 underline-offset-4 hover:underline">
            Panel admin
          </Link>
          <form action={logout} className="flex items-center gap-3">
            <span className="text-sm font-medium text-tanah">{admin.displayName}</span>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-base font-semibold text-hijau-900 hover:bg-hijau-100"
            >
              <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
              Keluar
            </button>
          </form>
        </div>
      </div>
      <div className={`${containerClass} py-10 md:py-12`}>{children}</div>
    </>
  );
}
