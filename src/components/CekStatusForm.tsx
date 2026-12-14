"use client";

import { useActionState, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { lookupStatus, type StatusState } from "@/app/cek-status/actions";
import { StatusChip } from "./StatusChip";
import { StatusTimeline } from "./StatusTimeline";
import { Turnstile } from "./Turnstile";
import { buttonClass, fieldClass, hintClass, labelClass } from "./ui";
import { formatDate } from "@/lib/dates";

const initial: StatusState = { nonce: 0 };

export function CekStatusForm({ siteKey }: { siteKey: string }) {
  const [state, action, pending] = useActionState(lookupStatus, initial);
  // Token Turnstile hanya berlaku sekali: widget dimuat ulang (key) dan token lama
  // diabaikan setiap kali hasil pencarian baru datang (nonce berubah).
  const [issued, setIssued] = useState({ nonce: 0, value: "" });
  const token = issued.nonce === state.nonce ? issued.value : "";
  const captchaKey = state.nonce;

  const result = state.result;

  return (
    <div className="space-y-10">
      <form action={action} className="space-y-6" aria-busy={pending}>
        <div>
          <label htmlFor="kode" className={labelClass}>
            Kode tiket
          </label>
          <span id="kode-hint" className={hintClass}>
            Contoh: SAPA-K7M2XP4R. Huruf besar atau kecil tidak berpengaruh.
          </span>
          <input
            id="kode"
            name="kode"
            type="text"
            required
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={40}
            aria-describedby={state.error ? "kode-hint kode-error" : "kode-hint"}
            aria-invalid={state.error ? true : undefined}
            className={`${fieldClass} font-semibold tracking-wider`}
          />
          {state.error && (
            <p id="kode-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold leading-normal text-merah">
              <AlertCircle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{state.error}</span>
            </p>
          )}
        </div>

        <Turnstile key={captchaKey} siteKey={siteKey} onToken={(value) => setIssued({ nonce: state.nonce, value })} />
        <input type="hidden" name="cf-turnstile-response" value={token} />

        <button type="submit" disabled={pending || (Boolean(siteKey) && !token)} className={buttonClass("utama")}>
          {pending ? (
            <>
              <LoaderCircle size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
              Mencari...
            </>
          ) : (
            "Cek status"
          )}
        </button>
      </form>

      {result && (
        <section aria-labelledby="hasil-judul" className="space-y-8">
          <div className="rounded-kartu bg-senja p-6 text-hijau-900">
            <p className="mb-1 text-base font-semibold">Status terkini</p>
            <div className="mb-4">
              <StatusChip status={result.status} />
            </div>
            <p className="text-sm font-medium leading-normal">{result.category}</p>
            <h2 id="hasil-judul" className="h3 mt-1">
              {result.title}
            </h2>
            <p className="mt-2 text-sm font-medium leading-normal">
              Dikirim {formatDate(result.createdAt)}
            </p>
          </div>

          <div>
            <h3 className="h3 mb-5">Riwayat status</h3>
            <StatusTimeline entries={result.history} />
          </div>
        </section>
      )}
    </div>
  );
}
