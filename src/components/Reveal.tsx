"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Muncul saat digulir (DESIGN.md bagian 8): opacity dan translateY tipis, sekali per bagian.
 * Konten tetap terlihat tanpa JavaScript, saat prefers-reduced-motion, dan untuk bagian yang
 * sudah terlihat atau dituju lewat tautan jangkar.
 */
export function Reveal({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    if (id && window.location.hash === `#${id}`) return;

    // Mengukur DOM lalu menyiapkan animasi: sinkronisasi dengan sistem luar, bukan turunan state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setArmed(true);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(el);

    const onHash = () => {
      if (id && window.location.hash === `#${id}`) setShown(true);
    };
    window.addEventListener("hashchange", onHash);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", onHash);
    };
  }, [id]);

  return (
    <section
      ref={ref}
      id={id}
      data-armed={armed}
      data-shown={shown}
      className={`reveal scroll-mt-[88px] ${className}`}
    >
      {children}
    </section>
  );
}
