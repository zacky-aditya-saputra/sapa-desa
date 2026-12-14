import { NextResponse, type NextRequest } from "next/server";

// Next 16: proxy.ts menggantikan middleware.ts.
// Hanya pengalihan cepat: tanpa cookie sesi, /admin/* dialihkan ke halaman masuk.
// Pemeriksaan sesungguhnya (sesi valid di database) ada di layout panel dan setiap aksi.
export function proxy(request: NextRequest) {
  const isLogin = request.nextUrl.pathname === "/admin/masuk";
  const hasSession = request.cookies.has("sapa_admin");

  const response =
    !hasSession && !isLogin
      ? NextResponse.redirect(new URL("/admin/masuk", request.url))
      : NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
