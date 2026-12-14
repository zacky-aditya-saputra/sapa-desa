"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { buttonClass } from "./ui";

const SCROLL_THRESHOLD = 50; // DESIGN.md 6.1

function isActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/aspirasi") return pathname.startsWith("/aspirasi");
  if (href === "/cek-status") return pathname === "/cek-status";
  return false;
}

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Satu ambang yang sama untuk naik dan turun, dengan requestAnimationFrame.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > SCROLL_THRESHOLD);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Tutup menu ponsel saat pindah halaman (disesuaikan saat render, bukan di efek).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setMenuOpen(false);
    if (restoreFocus) menuButtonRef.current?.focus();
  }, []);

  // Escape menutup menu, Tab berputar di dalam header selama menu terbuka.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu(true);
        return;
      }
      if (event.key !== "Tab" || !headerRef.current) return;
      const focusables = Array.from(
        headerRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  // Keadaan bilah: di luar Beranda selalu, di Beranda setelah digulir > 50 px atau saat menu terbuka.
  const bar = !isHome || scrolled || menuOpen;

  const textColor = bar ? "text-hijau-900" : "text-white";
  const underline = bar ? "border-hijau-600" : "border-white";

  return (
    <header
      ref={headerRef}
      data-state={bar ? "bilah" : "transparan"}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 motion-reduce:transition-none ${
        bar
          ? "border-garis bg-[rgba(253,249,243,0.88)] backdrop-blur-[16px]"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Menu utama"
        className="mx-auto flex h-[72px] w-full max-w-isi items-center gap-3 px-5 sm:px-8"
      >
        <Link
          href="/"
          className={`font-judul text-[22px] leading-none transition-colors duration-200 motion-reduce:transition-none sm:text-[26px] ${textColor}`}
        >
          SAPA Desa
        </Link>

        <ul className="ml-auto hidden items-center gap-7 text-base font-medium md:flex">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href, pathname);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`border-b-2 py-1 transition-colors duration-200 motion-reduce:transition-none ${textColor} ${
                    active ? underline : "border-transparent"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="ml-auto flex items-center gap-2 md:ml-7">
          <Link
            href="/kirim"
            className={`${buttonClass(
              bar ? "utama" : "kaca",
              "relative !min-h-10 !px-4 text-sm before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] md:!min-h-12 md:!px-6 md:text-base",
            )} duration-200 motion-reduce:transition-none`}
          >
            <span>Kirim<span className="hidden min-[360px]:inline">{" "}Aspirasi</span></span>
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuOpen}
            aria-controls="menu-ponsel"
            onClick={() => setMenuOpen((open) => !open)}
            className={`flex size-11 items-center justify-center rounded-full transition-colors duration-200 motion-reduce:transition-none md:hidden ${textColor}`}
          >
            {menuOpen ? (
              <X size={24} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu size={24} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="menu-ponsel"
          className="menu-ponsel absolute inset-x-0 top-full border-b border-garis bg-surface shadow-melayang md:hidden"
        >
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="border-t border-garis first:border-t-0">
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive(link.href, pathname) ? "page" : undefined}
                  className="flex min-h-14 items-center px-5 text-base font-semibold text-hijau-900 aria-[current=page]:bg-hijau-100"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
