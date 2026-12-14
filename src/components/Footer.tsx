import Link from "next/link";
import { NAV_LINKS, SITE_LONG_NAME, SITE_NAME } from "@/lib/site";
import { containerClass } from "./ui";

export function Footer() {
  return (
    <footer className="bg-hijau-700 py-14 text-krem">
      <div className={`${containerClass} flex flex-col justify-between gap-10 md:flex-row`}>
        <div>
          <p className="font-judul mb-2 text-[26px] leading-tight">{SITE_NAME}</p>
          <p className="max-w-sm text-base">
            {SITE_LONG_NAME}. Kelurahan Patemon, Kecamatan Gunungpati, Kota Semarang.
          </p>
        </div>
        <ul className="flex flex-col gap-1 text-base font-medium md:flex-row md:flex-wrap md:items-start md:gap-8">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="inline-block py-2.5 underline-offset-4 hover:underline">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
