"use server";

import { redirect } from "next/navigation";
import { loginAdmin, logoutAdmin } from "@/lib/admin";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password ||
    email.length > 254 ||
    password.length > 200
  ) {
    return { error: "Isi email dan kata sandi." };
  }

  let result;
  try {
    result = await loginAdmin(email, password);
  } catch {
    return { error: "Layanan belum siap digunakan. Hubungi pengelola sistem." };
  }
  if (!result.ok) return { error: result.error };
  redirect("/admin");
}

export async function logout() {
  await logoutAdmin();
  redirect("/admin/masuk");
}
