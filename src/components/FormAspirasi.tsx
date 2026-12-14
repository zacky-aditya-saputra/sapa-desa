"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  ImagePlus,
  Info,
  LoaderCircle,
  MapPin,
} from "lucide-react";
import { Turnstile } from "./Turnstile";
import { buttonClass, fieldClass, hintClass, labelClass } from "./ui";
import type { LatLng } from "./MapPicker";
import { formatBytes, processPhoto } from "@/lib/photo-client";
import { LIMITS, parseSubmissionForm, type FieldErrors } from "@/lib/validation";

const MapPicker = dynamic(() => import("./MapPicker"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="h-[280px] w-full rounded-kartu border border-garis bg-krem md:h-[360px]"
    />
  ),
});

type Category = { id: number; name: string };
type Mode = "anonim" | "identitas";

const ERROR_ORDER = [
  "categoryId",
  "title",
  "body",
  "latitude",
  "rt",
  "rw",
  "foto",
  "mode",
  "name",
  "whatsapp",
  "email",
  "address",
  "consent",
  "captcha",
  "form",
];

const ERROR_LABEL: Record<string, string> = {
  categoryId: "Kategori",
  title: "Judul",
  body: "Isi",
  latitude: "Titik lokasi",
  rt: "RT",
  rw: "RW",
  foto: "Foto",
  mode: "Mode pengirim",
  name: "Nama",
  whatsapp: "No. WhatsApp",
  email: "Email",
  address: "Alamat",
  consent: "Persetujuan",
  captcha: "Verifikasi anti-spam",
  id: "Permintaan",
};

function newId(): string {
  const c: Crypto = globalThis.crypto;
  if (typeof c.randomUUID === "function") return c.randomUUID();
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold leading-normal text-merah">
      <AlertCircle size={16} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

function Field({
  name,
  label,
  hint,
  required,
  error,
  children,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={`f-${name}`} className={labelClass}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {hint && (
        <span id={`f-${name}-hint`} className={hintClass}>
          {hint}
        </span>
      )}
      {children}
      <FieldError id={`f-${name}-error`} message={error} />
    </div>
  );
}

function describedBy(name: string, hasHint: boolean, error?: string): string | undefined {
  const ids = [hasHint ? `f-${name}-hint` : null, error ? `f-${name}-error` : null].filter(Boolean);
  return ids.length ? ids.join(" ") : undefined;
}

type PhotoState = { blob: Blob; previewUrl: string; size: number } | null;

export function FormAspirasi({
  categories,
  siteKey,
  center,
  zoom,
}: {
  categories: Category[];
  siteKey: string;
  center: LatLng;
  zoom: number;
}) {
  const [formKey, setFormKey] = useState(0);
  return (
    <FormInner
      key={formKey}
      categories={categories}
      siteKey={siteKey}
      center={center}
      zoom={zoom}
      onReset={() => {
        setFormKey((k) => k + 1);
        window.scrollTo({ top: 0 });
      }}
    />
  );
}

function FormInner({
  categories,
  siteKey,
  center,
  zoom,
  onReset,
}: {
  categories: Category[];
  siteKey: string;
  center: LatLng;
  zoom: number;
  onReset: () => void;
}) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [submissionId] = useState(newId);
  const [mode, setMode] = useState<Mode>("anonim");
  const [bodyLength, setBodyLength] = useState(0);
  const [point, setPoint] = useState<LatLng | null>(null);
  const [geoMessage, setGeoMessage] = useState("");
  const [photo, setPhoto] = useState<PhotoState>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [token, setToken] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);
  const [sentAs, setSentAs] = useState<Mode>("anonim");
  const [dragging, setDragging] = useState(false);

  // Bebaskan URL pratinjau bila foto diganti atau komponen dilepas.
  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.previewUrl);
    };
  }, [photo]);

  const focusField = useCallback((key: string) => {
    const el = document.getElementById(key === "form" ? "f-form" : `f-${key}`);
    if (el) {
      el.scrollIntoView({ block: "center" });
      el.focus({ preventScroll: true });
    }
  }, []);

  async function choosePhoto(file: File | null | undefined) {
    if (!file) return;
    setErrors((prev) => ({ ...prev, foto: undefined }));
    setPhotoBusy(true);
    const result = await processPhoto(file);
    setPhotoBusy(false);
    if (!result.ok) {
      setErrors((prev) => ({ ...prev, foto: result.message }));
      return;
    }
    setPhoto({ blob: result.blob, previewUrl: result.previewUrl, size: result.blob.size });
  }

  function useMyLocation() {
    setGeoMessage("");
    if (!("geolocation" in navigator)) {
      setGeoMessage("Browser Anda tidak mendukung lokasi. Tandai titik langsung di peta.");
      return;
    }
    setGeoMessage("Mencari lokasi Anda...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setErrors((prev) => ({ ...prev, latitude: undefined }));
        setGeoMessage("Lokasi Anda sudah ditandai. Geser penanda bila kurang tepat.");
      },
      (err) => {
        setGeoMessage(
          err.code === err.PERMISSION_DENIED
            ? "Izin lokasi ditolak. Tandai titik langsung di peta."
            : "Lokasi belum bisa ditemukan. Tandai titik langsung di peta.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || photoBusy || !formRef.current) return;

    const fd = new FormData(formRef.current);
    fd.set("id", submissionId);
    if (point) {
      fd.set("latitude", String(point.lat));
      fd.set("longitude", String(point.lng));
    }
    fd.delete("foto");
    if (photo) fd.set("foto", photo.blob, "foto.jpg");
    if (token) fd.set("cf-turnstile-response", token);

    const parsed = parseSubmissionForm(fd);
    const found: FieldErrors = parsed.ok ? {} : { ...parsed.errors };
    if (siteKey && !token) found.captcha = "Selesaikan verifikasi anti-spam di atas tombol Kirim.";

    if (Object.keys(found).length > 0) {
      setErrors(found);
      const first = ERROR_ORDER.find((key) => found[key]);
      if (first) window.setTimeout(() => focusField(first), 0);
      return;
    }

    setErrors({});
    setSending(true);
    try {
      const res = await fetch("/api/kirim", { method: "POST", body: fd });
      const data = (await res.json().catch(() => null)) as
        | { ok: true; ticket: string }
        | { ok: false; errors?: FieldErrors; message?: string; captcha?: boolean }
        | null;

      if (res.ok && data?.ok) {
        setSentAs(mode);
        setTicket(data.ticket);
        window.scrollTo({ top: 0 });
        return;
      }

      const next: FieldErrors = {};
      if (data && !data.ok) {
        if (data.errors) Object.assign(next, data.errors);
        if (data.captcha) {
          next.captcha = data.message;
          setToken("");
          setCaptchaKey((k) => k + 1);
        } else if (data.message) {
          next.form = data.message;
        }
      }
      if (Object.keys(next).length === 0) {
        next.form = "Pengajuan belum terkirim. Isian Anda tidak hilang, silakan coba lagi.";
      }
      setErrors(next);
      const first = ERROR_ORDER.find((key) => next[key]);
      if (first) window.setTimeout(() => focusField(first), 0);
    } catch {
      setErrors({
        form: "Tidak ada sambungan internet. Isian Anda tidak hilang, silakan coba lagi.",
      });
      window.setTimeout(() => focusField("form"), 0);
    } finally {
      setSending(false);
    }
  }

  if (ticket) {
    return <SuccessPanel ticket={ticket} anonymous={sentAs === "anonim"} onAnother={onReset} />;
  }

  const errorKeys = ERROR_ORDER.filter((key) => errors[key] && key !== "form");
  const identity = mode === "identitas";

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-12" aria-busy={sending}>
      {errors.form && (
        <div
          id="f-form"
          tabIndex={-1}
          role="alert"
          className="flex items-start gap-3 rounded-kartu bg-merah-100 p-4 text-base font-semibold text-merah"
        >
          <AlertTriangle size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{errors.form}</span>
        </div>
      )}

      {errorKeys.length > 1 && (
        <div role="alert" className="rounded-kartu bg-merah-100 p-4 text-merah">
          <p className="mb-2 font-semibold">Ada {errorKeys.length} isian yang perlu diperbaiki:</p>
          <ul className="list-disc space-y-1 pl-5 text-base">
            {errorKeys.map((key) => (
              <li key={key}>
                <a
                  href={`#f-${key}`}
                  onClick={(e) => {
                    e.preventDefault();
                    focusField(key);
                  }}
                  className="font-semibold underline underline-offset-4"
                >
                  {ERROR_LABEL[key] ?? key}
                </a>
                : {errors[key]}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Honeypot (prd 5.3): disembunyikan dari warga dan pembaca layar. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-website`}>Jangan diisi</label>
        <input id={`${uid}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {/* 1. Isi pengajuan */}
      <section aria-labelledby="bagian-isi" className="space-y-6">
        <h2 id="bagian-isi" className="h3">
          1. Isi pengajuan
        </h2>

        <Field name="categoryId" label="Kategori" required error={errors.categoryId}>
          <select
            id="f-categoryId"
            name="categoryId"
            defaultValue=""
            required
            aria-required="true"
            aria-invalid={errors.categoryId ? true : undefined}
            aria-describedby={describedBy("categoryId", false, errors.categoryId)}
            className={fieldClass}
          >
            <option value="" disabled>
              Pilih kategori
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field
          name="title"
          label="Judul"
          hint={`Ringkas dalam satu kalimat (${LIMITS.titleMin} sampai ${LIMITS.titleMax} karakter).`}
          required
          error={errors.title}
        >
          <input
            id="f-title"
            name="title"
            type="text"
            maxLength={LIMITS.titleMax}
            autoComplete="off"
            aria-required="true"
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={describedBy("title", true, errors.title)}
            className={fieldClass}
          />
        </Field>

        <Field
          name="body"
          label="Isi"
          hint="Ceritakan apa yang terjadi, di mana, dan apa yang Anda harapkan."
          required
          error={errors.body}
        >
          <textarea
            id="f-body"
            name="body"
            rows={7}
            maxLength={LIMITS.bodyMax}
            onChange={(e) => setBodyLength(e.target.value.length)}
            aria-required="true"
            aria-invalid={errors.body ? true : undefined}
            aria-describedby={`${describedBy("body", true, errors.body) ?? ""} f-body-count`.trim()}
            className={`${fieldClass} resize-y`}
          />
          <p id="f-body-count" className="mt-1.5 text-sm font-medium leading-normal text-tanah">
            {bodyLength.toLocaleString("id-ID")} dari {LIMITS.bodyMax.toLocaleString("id-ID")} karakter
          </p>
        </Field>
      </section>

      {/* 2. Lokasi */}
      <section aria-labelledby="bagian-lokasi" className="space-y-4">
        <h2 id="bagian-lokasi" className="h3">
          2. Lokasi
        </h2>
        <div>
          <p className={labelClass}>
            Titik lokasi<span aria-hidden="true"> *</span>
          </p>
          <span id="f-latitude-hint" className={hintClass}>
            Ketuk atau klik peta untuk menandai lokasi. Penanda bisa digeser.
          </span>
        </div>
        <button type="button" onClick={useMyLocation} className={buttonClass("sekunder")}>
          <MapPin size={20} strokeWidth={1.75} aria-hidden="true" />
          Gunakan lokasi saya
        </button>
        <p role="status" aria-live="polite" className="min-h-[1.5em] text-sm font-medium leading-normal text-tanah">
          {point && !geoMessage ? "Titik lokasi sudah ditandai." : geoMessage}
        </p>
        <MapPicker
          center={center}
          zoom={zoom}
          value={point}
          onChange={(p) => {
            setPoint(p);
            setErrors((prev) => ({ ...prev, latitude: undefined }));
          }}
          invalid={Boolean(errors.latitude)}
          describedBy={describedBy("latitude", true, errors.latitude)}
        />
        <FieldError id="f-latitude-error" message={errors.latitude} />

        <div className="grid grid-cols-2 gap-4 pt-2">
          <Field name="rt" label="RT" hint="Boleh dikosongkan." error={errors.rt}>
            <input
              id="f-rt"
              name="rt"
              type="text"
              inputMode="numeric"
              maxLength={3}
              autoComplete="off"
              aria-invalid={errors.rt ? true : undefined}
              aria-describedby={describedBy("rt", true, errors.rt)}
              className={fieldClass}
            />
          </Field>
          <Field name="rw" label="RW" hint="Boleh dikosongkan." error={errors.rw}>
            <input
              id="f-rw"
              name="rw"
              type="text"
              inputMode="numeric"
              maxLength={3}
              autoComplete="off"
              aria-invalid={errors.rw ? true : undefined}
              aria-describedby={describedBy("rw", true, errors.rw)}
              className={fieldClass}
            />
          </Field>
        </div>
      </section>

      {/* 3. Foto */}
      <section aria-labelledby="bagian-foto" className="space-y-4">
        <h2 id="bagian-foto" className="h3">
          3. Foto
        </h2>
        <div>
          <p className={labelClass}>Foto (boleh dikosongkan)</p>
          <span id="f-foto-hint" className={hintClass}>
            Satu foto JPEG, PNG, atau WebP, maksimal 5 MB. Data tersembunyi di foto, termasuk
            koordinat GPS, dihapus di browser Anda sebelum diunggah.
          </span>
        </div>

        {photo ? (
          <div className="flex items-center gap-4 rounded-kartu border border-garis bg-surface p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.previewUrl} alt="Pratinjau foto yang dilampirkan" className="size-20 rounded-isian object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold">Foto dilampirkan</p>
              <p className="text-sm font-medium leading-normal text-tanah">{formatBytes(photo.size)}</p>
            </div>
            <button type="button" onClick={() => setPhoto(null)} className={buttonClass("sekunder", "!min-h-11 !px-4")}>
              Hapus
            </button>
          </div>
        ) : (
          <label
            htmlFor="f-foto"
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void choosePhoto(e.dataTransfer.files?.[0]);
            }}
            className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-kartu border-[1.5px] border-dashed border-garis-input px-4 py-6 text-center text-base font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pagar ${
              dragging ? "bg-hijau-100" : "bg-surface"
            }`}
          >
            {photoBusy ? (
              <>
                <LoaderCircle size={24} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
                Memproses foto...
              </>
            ) : (
              <>
                <ImagePlus size={24} strokeWidth={1.75} aria-hidden="true" />
                Pilih foto atau seret ke sini
              </>
            )}
            <input
              id="f-foto"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-describedby={describedBy("foto", true, errors.foto)}
              onChange={(e) => {
                void choosePhoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        )}
        <FieldError id="f-foto-error" message={errors.foto} />
      </section>

      {/* 4. Pengirim */}
      <section aria-labelledby="bagian-pengirim" className="space-y-6">
        <h2 id="bagian-pengirim" className="h3">
          4. Pengirim
        </h2>

        <fieldset>
          <legend className={labelClass}>
            Mode pengirim<span aria-hidden="true"> *</span>
          </legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {(
              [
                { value: "anonim", title: "Anonim", text: "Tidak ada data diri yang disimpan. Admin tidak tahu siapa Anda." },
                { value: "identitas", title: "Dengan identitas", text: "Nama dan WhatsApp diminta agar kelurahan bisa mengabari Anda." },
              ] as const
            ).map((option, index) => (
              <label
                key={option.value}
                className="relative flex min-h-24 cursor-pointer gap-3 rounded-kartu border border-garis-input bg-surface p-4 has-[:checked]:border-2 has-[:checked]:border-hijau-600 has-[:checked]:bg-hijau-100 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pagar"
              >
                <input
                  id={index === 0 ? "f-mode" : undefined}
                  type="radio"
                  name="mode"
                  value={option.value}
                  checked={mode === option.value}
                  onChange={() => setMode(option.value)}
                  className="peer sr-only"
                />
                <span aria-hidden="true" className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-garis-input bg-surface peer-checked:border-hijau-600 peer-checked:bg-hijau-600 peer-checked:[&>svg]:opacity-100">
                  <Check size={14} strokeWidth={3} className="text-white opacity-0" />
                </span>
                <span>
                  <span className="block text-base font-semibold">{option.title}</span>
                  <span className="block text-sm font-medium leading-normal text-tanah">{option.text}</span>
                </span>
              </label>
            ))}
          </div>
          <FieldError id="f-mode-error" message={errors.mode} />
        </fieldset>

        {!identity && (
          <div className="flex items-start gap-3 rounded-kartu border border-garis bg-surface p-4 text-base">
            <Info size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pagar" aria-hidden="true" />
            <p>
              Isi tulisan, titik lokasi, dan foto tetap bisa membuat orang lain menebak siapa
              pengirimnya. Pada pengiriman anonim, kode tiket yang hilang tidak bisa dipulihkan.
            </p>
          </div>
        )}

        {/* Tetap dipasang agar isian tidak hilang saat berganti mode; dinonaktifkan agar tidak ikut terkirim. */}
        <fieldset disabled={!identity} hidden={!identity} className="space-y-6">
          <legend className="sr-only">Data diri</legend>
          <Field name="name" label="Nama" required error={errors.name}>
            <input
              id="f-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describedBy("name", false, errors.name)}
              className={fieldClass}
            />
          </Field>
          <Field
            name="whatsapp"
            label="No. WhatsApp"
            hint="Dipakai kelurahan untuk mengabari perkembangan. Contoh: 081234567890."
            required
            error={errors.whatsapp}
          >
            <input
              id="f-whatsapp"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={30}
              aria-invalid={errors.whatsapp ? true : undefined}
              aria-describedby={describedBy("whatsapp", true, errors.whatsapp)}
              className={fieldClass}
            />
          </Field>
          <Field name="email" label="Email" hint="Boleh dikosongkan." error={errors.email}>
            <input
              id="f-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy("email", true, errors.email)}
              className={fieldClass}
            />
          </Field>
          <Field name="address" label="Alamat" hint="Boleh dikosongkan." error={errors.address}>
            <textarea
              id="f-address"
              name="address"
              rows={3}
              maxLength={300}
              autoComplete="street-address"
              aria-invalid={errors.address ? true : undefined}
              aria-describedby={describedBy("address", true, errors.address)}
              className={`${fieldClass} resize-y`}
            />
          </Field>
        </fieldset>
      </section>

      {/* 5. Kirim */}
      <section aria-labelledby="bagian-kirim" className="space-y-6">
        <h2 id="bagian-kirim" className="h3">
          5. Kirim
        </h2>

        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base">
          <input type="checkbox" name="isPublic" className="mt-1 size-5 shrink-0 accent-hijau-600" />
          <span>
            <span className="font-semibold">Boleh ditampilkan di Daftar Aspirasi.</span>{" "}
            Yang tampil hanya kategori, judul, isi, RT/RW, status, dan tanggal. Nama, kontak, foto,
            dan titik lokasi tidak ditampilkan.
          </span>
        </label>

        <div>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base">
            <input
              id="f-consent"
              type="checkbox"
              name="consent"
              aria-required="true"
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={describedBy("consent", false, errors.consent)}
              className="mt-1 size-5 shrink-0 accent-hijau-600"
            />
            <span>
              Saya setuju data yang saya isi dipakai untuk menindaklanjuti pengajuan ini.{" "}
              <Link
                href="/#privasi"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-pagar underline underline-offset-4"
              >
                Baca data apa saja yang disimpan
              </Link>
              <span aria-hidden="true"> *</span>
            </span>
          </label>
          <FieldError id="f-consent-error" message={errors.consent} />
        </div>

        <div id="f-captcha" tabIndex={-1}>
          <Turnstile key={captchaKey} siteKey={siteKey} onToken={setToken} />
          <FieldError id="f-captcha-error" message={errors.captcha} />
        </div>

        <button type="submit" disabled={sending || photoBusy} className={buttonClass("utama", "w-full sm:w-auto")}>
          {sending ? (
            <>
              <LoaderCircle size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
              Mengirim...
            </>
          ) : (
            "Kirim"
          )}
        </button>
      </section>
    </form>
  );
}

function SuccessPanel({
  ticket,
  anonymous,
  onAnother,
}: {
  ticket: string;
  anonymous: boolean;
  onAnother: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(ticket);
    } catch {
      const area = document.createElement("textarea");
      area.value = ticket;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="font-judul h2 mb-3 outline-none">
          Pengajuan Anda sudah terkirim
        </h2>
        <p className="prose-isi">
          Simpan kode tiket di bawah ini, dengan menyalinnya atau menangkap layar. Kode ini yang
          Anda pakai di halaman Cek Status untuk melihat perkembangan.
        </p>
      </div>

      <div className="rounded-kartu bg-senja p-6 text-hijau-900">
        <p className="mb-1 text-base font-semibold">Kode tiket Anda</p>
        <p className="kode-tiket mb-4 break-all">{ticket}</p>
        <button type="button" onClick={copy} className={buttonClass("sekunder", "!min-h-11")}>
          {copied ? (
            <Check size={20} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Copy size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
          {copied ? "Tersalin" : "Salin kode"}
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {copied ? "Kode tiket tersalin" : ""}
        </span>
      </div>

      {anonymous && (
        <div className="flex items-start gap-3 rounded-kartu bg-merah-100 p-4 text-base text-hijau-900">
          <AlertTriangle size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-merah" aria-hidden="true" />
          <p>
            Anda mengirim secara anonim, jadi kode ini satu-satunya cara mengecek perkembangan.
            Jika hilang, kode tidak bisa dipulihkan.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href="/cek-status" className={buttonClass("utama")}>
          Cek status
        </Link>
        <button type="button" onClick={onAnother} className={buttonClass("sekunder")}>
          Kirim aspirasi lain
        </button>
      </div>
    </div>
  );
}
