"use client";

import { useRef } from "react";
import { Download } from "lucide-react";
import { buttonClass } from "./ui";

/** Pengingat data pribadi sebelum mengunduh (prd 5.9). */
export function ExportButton({ href }: { href: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className={buttonClass("sekunder")}>
        <Download size={20} strokeWidth={1.75} aria-hidden="true" />
        Unduh Excel
      </button>
      <dialog
        ref={ref}
        aria-labelledby="unduh-judul"
        className="m-auto w-[min(92vw,460px)] rounded-kartu border border-garis bg-surface p-6 text-hijau-900 backdrop:bg-hijau-900/50"
      >
        <h2 id="unduh-judul" className="h3 mb-2">
          File ini berisi data pribadi
        </h2>
        <p className="prose-isi mb-6">
          Nama, No. WhatsApp, email, dan alamat pelapor ikut tersimpan di file. Simpan di tempat
          yang aman dan jangan disebarkan. Hapus file bila sudah tidak diperlukan.
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => ref.current?.close()} className={buttonClass("sekunder")}>
            Batal
          </button>
          <a href={href} onClick={() => ref.current?.close()} className={buttonClass("utama")}>
            Saya mengerti, unduh
          </a>
        </div>
      </dialog>
    </>
  );
}
