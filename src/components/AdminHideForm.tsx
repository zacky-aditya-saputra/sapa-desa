"use client";

import { useActionState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { setHidden, type ActionState } from "@/app/admin/(panel)/pengajuan/[id]/actions";
import { buttonClass, fieldClass, labelClass } from "./ui";
import { HIDE_REASONS, HIDE_REASON_LABEL } from "@/lib/status";

const initial: ActionState = { nonce: 0 };

export function AdminHideForm({ id, hidden }: { id: string; hidden: boolean }) {
  const [state, action, pending] = useActionState(setHidden, initial);
  return (
    <form action={action} className="space-y-4" aria-busy={pending}>
      <input type="hidden" name="id" value={id} />
      {hidden ? (
        <>
          <input type="hidden" name="aksi" value="tampilkan" />
          <button type="submit" disabled={pending} className={buttonClass("sekunder")}>
            Tampilkan kembali
          </button>
        </>
      ) : (
        <>
          <input type="hidden" name="aksi" value="sembunyikan" />
          <div>
            <label htmlFor="alasan" className={labelClass}>
              Alasan
            </label>
            <select id="alasan" name="alasan" defaultValue="" required className={fieldClass}>
              <option value="" disabled>
                Pilih alasan
              </option>
              {HIDE_REASONS.map((r) => (
                <option key={r} value={r}>
                  {HIDE_REASON_LABEL[r]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="catatan" className={labelClass}>
              Catatan (boleh dikosongkan)
            </label>
            <textarea id="catatan" name="catatan" rows={2} maxLength={500} className={`${fieldClass} resize-y`} />
          </div>
          <button type="submit" disabled={pending} className={buttonClass("bahaya")}>
            Sembunyikan dari publik
          </button>
        </>
      )}
      {state.error && (
        <p role="alert" className="flex items-start gap-1.5 text-sm font-semibold leading-normal text-merah">
          <AlertCircle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </p>
      )}
      {state.ok && !state.error && (
        <p role="status" className="flex items-center gap-1.5 text-sm font-semibold leading-normal text-hijau-700">
          <Check size={16} strokeWidth={2} aria-hidden="true" />
          {state.ok}
        </p>
      )}
    </form>
  );
}
