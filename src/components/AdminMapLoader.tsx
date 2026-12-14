"use client";

import dynamic from "next/dynamic";

const AdminMap = dynamic(() => import("./AdminMap"), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="h-[280px] w-full rounded-kartu border border-garis bg-krem md:h-[340px]" />,
});

export function AdminMapLoader({ lat, lng }: { lat: number; lng: number }) {
  return <AdminMap lat={lat} lng={lng} />;
}
