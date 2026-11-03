import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_SESION, leerToken } from "@/lib/auth";

const PUBLICAS = ["/login", "/api/auth/login"];
const PERMITIDAS_CAMBIO = ["/cambiar-clave", "/api/auth/cambiar", "/api/auth/logout"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const esApi = pathname.startsWith("/api/");
  const sesion = leerToken(request.cookies.get(COOKIE_SESION)?.value);

  if (!sesion) {
    if (PUBLICAS.includes(pathname)) return NextResponse.next();
    return esApi
      ? NextResponse.json({ error: "No autenticado." }, { status: 401 })
      : NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (sesion.cambiarClave && !PERMITIDAS_CAMBIO.includes(pathname)) {
    return esApi
      ? NextResponse.json({ error: "Debe cambiar la contraseña." }, { status: 403 })
      : NextResponse.redirect(new URL("/cambiar-clave", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
