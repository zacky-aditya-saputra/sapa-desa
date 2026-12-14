import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/soft.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SITE_LONG_NAME, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: `${SITE_NAME}: ${SITE_LONG_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Sampaikan aspirasi, kritik, saran, atau pengaduan tentang lingkungan dan pembangunan Kelurahan Patemon. Tanpa akun, dan bisa tanpa nama.",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#F9F1E0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-svh">
        <a
          href="#isi"
          className="fixed left-4 top-2 z-[60] -translate-y-20 rounded-full bg-hijau-900 px-5 py-3 text-base font-semibold text-white focus:translate-y-0"
        >
          Lewati ke konten
        </a>
        <Navbar />
        <main id="isi">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
