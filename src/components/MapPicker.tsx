"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";

export type LatLng = { lat: number; lng: number };

/**
 * Peta pemilih titik lokasi (DESIGN.md 6.5). Leaflet + tile OpenStreetMap.
 * Dimuat hanya di /kirim lewat dynamic import, tidak di Beranda (prd 5.2).
 */
export default function MapPicker({
  center,
  zoom,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  center: LatLng;
  zoom: number;
  value: LatLng | null;
  onChange: (value: LatLng) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  // Buat peta sekali.
  useEffect(() => {
    let disposed = false;
    const el = containerRef.current;
    if (!el) return;

    import("leaflet").then((L) => {
      if (disposed || !containerRef.current) return;
      leafletRef.current = L;

      const map = L.map(containerRef.current, {
        center: [center.lat, center.lng],
        zoom,
        scrollWheelZoom: false, // agar gulir halaman tidak tersangkut di peta
        keyboard: true,
      });
      mapRef.current = map;

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);

      const place = (pos: LatLng) => {
        if (!markerRef.current) {
          const icon = L.divIcon({
            className: "",
            html: '<div class="penanda-sapa"></div>',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });
          const marker = L.marker([pos.lat, pos.lng], { icon, draggable: true, keyboard: false }).addTo(map);
          marker.on("dragend", () => {
            const p = marker.getLatLng();
            onChangeRef.current({ lat: p.lat, lng: p.lng });
          });
          markerRef.current = marker;
        } else {
          markerRef.current.setLatLng([pos.lat, pos.lng]);
        }
        onChangeRef.current(pos);
      };

      map.on("click", (e) => place({ lat: e.latlng.lat, lng: e.latlng.lng }));

      // Papan ketik: Enter menandai titik di tengah peta, panah menggeser peta.
      map.getContainer().addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const c = map.getCenter();
          place({ lat: c.lat, lng: c.lng });
        }
      });

      if (value) place(value);
    });

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // Peta dibuat sekali; perubahan nilai ditangani efek berikutnya.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sinkronkan penanda bila nilai berubah dari luar (mis. tombol "Gunakan lokasi saya").
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map || !value) return;
    if (!markerRef.current) {
      const icon = L.divIcon({
        className: "",
        html: '<div class="penanda-sapa"></div>',
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const marker = L.marker([value.lat, value.lng], { icon, draggable: true, keyboard: false }).addTo(map);
      marker.on("dragend", () => {
        const p = marker.getLatLng();
        onChangeRef.current({ lat: p.lat, lng: p.lng });
      });
      markerRef.current = marker;
    } else {
      const current = markerRef.current.getLatLng();
      if (current.lat !== value.lat || current.lng !== value.lng) {
        markerRef.current.setLatLng([value.lat, value.lng]);
      }
    }
    if (!map.getBounds().contains([value.lat, value.lng])) {
      map.setView([value.lat, value.lng], Math.max(map.getZoom(), 17));
    }
  }, [value]);

  return (
    <div
      ref={containerRef}
      id="f-latitude"
      role="application"
      tabIndex={0}
      aria-label="Peta. Klik atau ketuk untuk menandai titik lokasi. Dengan papan ketik, geser peta dengan tombol panah lalu tekan Enter untuk menandai titik di tengah peta."
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={`z-0 h-[280px] w-full overflow-hidden rounded-kartu border bg-krem md:h-[360px] ${
        invalid ? "border-merah" : "border-garis"
      }`}
    />
  );
}
