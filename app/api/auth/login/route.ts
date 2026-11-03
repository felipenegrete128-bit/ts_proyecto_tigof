import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { COOKIE_SESION, crearToken, opcionesCookie, verificarClave } from "@/lib/auth";

// Hash ficticio para que el tiempo de respuesta no revele si el correo existe.
const HASH_FALSO = "00".repeat(16) + ":" + "00".repeat(64);

export async function POST(request: Request) {
  const { email, clave } = (await request.json().catch(() => ({}))) as {
    email?: string;
    clave?: string;
  };
  if (typeof email !== "string" || typeof clave !== "string") {
    return NextResponse.json({ error: "Datos incompletos." }, { status: 400 });
  }

  const resultado = await getPool().query(
    "SELECT email, password_hash, debe_cambiar FROM usuarios WHERE email = $1",
    [email.trim().toLowerCase()]
  );
  const usuario = resultado.rows[0];
  const valida = verificarClave(clave, usuario?.password_hash ?? HASH_FALSO);
  if (!usuario || !valida) {
    return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
  }

  const respuesta = NextResponse.json({ cambiarClave: usuario.debe_cambiar });
  respuesta.cookies.set(COOKIE_SESION, crearToken(usuario.email, usuario.debe_cambiar), opcionesCookie());
  return respuesta;
}
