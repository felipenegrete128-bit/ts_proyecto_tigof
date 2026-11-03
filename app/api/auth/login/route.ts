import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { COOKIE_SESION, crearToken, opcionesCookie, verificarClave } from "@/lib/auth";

// Hash ficticio para que el tiempo de respuesta no revele si el correo existe.
const HASH_FALSO = "00".repeat(16) + ":" + "00".repeat(64);

const MAX_INTENTOS = 5;
const BLOQUEO_MS = 15 * 60 * 1000;
const fallos = new Map<string, { n: number; hasta: number }>();

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const { email, clave } = (await request.json().catch(() => ({}))) as {
    email?: string;
    clave?: string;
  };
  if (typeof email !== "string" || typeof clave !== "string") {
    return NextResponse.json({ error: "Datos incompletos." }, { status: 400 });
  }

  const llave = `${ip}|${email.trim().toLowerCase()}`;
  const previo = fallos.get(llave);
  if (previo && previo.n >= MAX_INTENTOS && previo.hasta > Date.now()) {
    return NextResponse.json(
      { error: "Demasiados intentos. Intenta de nuevo en 15 minutos." },
      { status: 429 }
    );
  }

  const resultado = await getPool().query(
    "SELECT email, password_hash, debe_cambiar FROM usuarios WHERE email = $1",
    [email.trim().toLowerCase()]
  );
  const usuario = resultado.rows[0];
  const valida = verificarClave(clave, usuario?.password_hash ?? HASH_FALSO);
  if (!usuario || !valida) {
    const vigente = previo && previo.hasta > Date.now() ? previo.n : 0;
    fallos.set(llave, { n: vigente + 1, hasta: Date.now() + BLOQUEO_MS });
    return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
  }

  fallos.delete(llave);
  const respuesta = NextResponse.json({ cambiarClave: usuario.debe_cambiar });
  respuesta.cookies.set(COOKIE_SESION, crearToken(usuario.email, usuario.debe_cambiar), opcionesCookie());
  return respuesta;
}
