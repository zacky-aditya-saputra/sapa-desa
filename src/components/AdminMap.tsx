"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

/** Peta baca-saja untuk detail pengajuan di panel admin. */
export default function AdminMap({ lat, lng }: { lat: number; lng: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    import("leaflet").then((L) => {
      if (disposed || !ref.current) return;
      const map = L.map(ref.current, { center: [lat, lng], zoom: 17, scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);
      L.marker([lat, lng], {
        icon: L.divIcon({ className: "", html: '<div class="penanda-sapa"></div>', iconSize: [28, 28], iconAnchor: [14, 14] }),
        keyboard: false,
      }).addTo(map);
      cleanup = () => map.remove();
    });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [lat, lng]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={`Peta titik lokasi pengajuan, koordinat ${lat.toFixed(5)}, ${lng.toFixed(5)}`}
      className="z-0 h-[280px] w-full overflow-hidden rounded-kartu border border-garis bg-krem md:h-[340px]"
    />
  );
}
