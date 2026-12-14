"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, Check, LoaderCircle } from "lucide-react";
import { changeStatus, type ActionState } from "@/app/admin/(panel)/pengajuan/[id]/actions";
import { buttonClass, fieldClass, hintClass, labelClass } from "./ui";
import { STATUS_LABEL, SUBMISSION_STATUSES, type SubmissionStatus } from "@/lib/status";

const initial: ActionState = { nonce: 0 };

export function AdminStatusForm({ id, current }: { id: string; current: SubmissionStatus }) {
  const [state, action, pending] = useActionState(changeStatus, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<SubmissionStatus>(current);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.nonce, state.ok]);

  function onSave() {
    const note = (formRef.current?.elements.namedItem("note") as HTMLTextAreaElement | null)?.value.trim() ?? "";
    if (status === "ditolak" && !note) {
      setLocalError("Alasan penolakan wajib diisi.");
      document.getElementById("note")?.focus();
      return;
    }
    setLocalError("");
    // Selesai dan Ditolak meminta konfirmasi (prd 5.9).
    if ((status === "selesai" || status === "ditolak") && status !== current) {
      dialogRef.current?.showModal();
    } else {
      formRef.current?.requestSubmit();
    }
  }

  const error = localError || state.error;

  return (
    <form ref={formRef} action={action} className="space-y-5" aria-busy={pending}>
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor="status" className={labelClass}>
          Status
        </label>
        <select
          id="status"
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
          className={fieldClass}
        >
          {SUBMISSION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="note" className={labelClass}>
          Tanggapan untuk pelapor{status === "ditolak" && <span aria-hidden="true"> *</span>}
        </label>
        <span id="note-hint" className={hintClass}>
          Tanggapan ini tampil di halaman Cek Status. {status === "ditolak" ? "Wajib diisi untuk status Ditolak." : "Boleh dikosongkan."}
        </span>
        <textarea
          id="note"
          name="note"
          rows={4}
          maxLength={1000}
          aria-describedby={error ? "note-hint note-error" : "note-hint"}
          aria-invalid={localError ? true : undefined}
          className={`${fieldClass} resize-y`}
        />
        {error && (
          <p id="note-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold leading-normal text-merah">
            <AlertCircle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
        {state.ok && !error && (
          <p role="status" className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold leading-normal text-hijau-700">
            <Check size={16} strokeWidth={2} aria-hidden="true" />
            {state.ok}
          </p>
        )}
      </div>
      <button type="button" onClick={onSave} disabled={pending} className={buttonClass("utama")}>
        {pending ? (
          <>
            <LoaderCircle size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
            Menyimpan...
          </>
        ) : (
          "Simpan status"
        )}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="konfirmasi-judul"
        className="m-auto w-[min(92vw,440px)] rounded-kartu border border-garis bg-surface p-6 text-hijau-900 backdrop:bg-hijau-900/50"
      >
        <h2 id="konfirmasi-judul" className="h3 mb-2">
          Ubah status menjadi {STATUS_LABEL[status]}?
        </h2>
        <p className="prose-isi mb-6">
          Pelapor akan melihat status dan tanggapan ini di halaman Cek Status.
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => dialogRef.current?.close()} className={buttonClass("sekunder")}>
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              dialogRef.current?.close();
              formRef.current?.requestSubmit();
            }}
            className={buttonClass(status === "ditolak" ? "bahaya" : "utama")}
          >
            Ya, simpan
          </button>
        </div>
      </dialog>
    </form>
  );
}
