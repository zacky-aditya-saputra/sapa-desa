import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { Page } from "@/components/Page";
import { getAdmin } from "@/lib/admin";

export const metadata: Metadata = {
  title: "Masuk Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function MasukPage() {
  let admin = null;
  try {
    admin = await getAdmin();
  } catch {
    admin = null;
  }
  if (admin) redirect("/admin");

  return (
    <Page narrow>
      <h1 className="font-judul h1 mb-3">Masuk admin</h1>
      <p className="prose-isi mb-10">Khusus petugas Kelurahan Patemon.</p>
      <LoginForm />
    </Page>
  );
}
