"use client";

import { useActionState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { login, type LoginState } from "@/app/admin/masuk/actions";
import { buttonClass, fieldClass, labelClass } from "./ui";

const initial: LoginState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form action={action} className="space-y-6" aria-busy={pending}>
      {state.error && (
        <p role="alert" className="flex items-start gap-2 rounded-kartu bg-merah-100 p-4 text-base font-semibold text-merah">
          <AlertCircle size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </p>
      )}
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className={fieldClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Kata sandi
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={fieldClass} />
      </div>
      <button type="submit" disabled={pending} className={buttonClass("utama")}>
        {pending ? (
          <>
            <LoaderCircle size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
            Masuk...
          </>
        ) : (
          "Masuk"
        )}
      </button>
    </form>
  );
}
