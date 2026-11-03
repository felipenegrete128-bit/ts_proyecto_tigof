import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import {
  COOKIE_SESION,
  crearToken,
  hashClave,
  leerToken,
  opcionesCookie,
  verificarClave,
} from "@/lib/auth";

export async function POST(request: Request) {
  const sesion = leerToken(request.headers.get("cookie")?.match(/(?:^|; )sesion=([^;]+)/)?.[1]);
  if (!sesion) return NextResponse.json({ error: "No autenticado." }, { status: 401 });

  const { actual, nueva } = (await request.json().catch(() => ({}))) as {
    actual?: string;
    nueva?: string;
  };
  if (typeof actual !== "string" || typeof nueva !== "string") {
    return NextResponse.json({ error: "Datos incompletos." }, { status: 400 });
  }
  if (nueva.length < 10 || !/[a-zA-Z]/.test(nueva) || !/\d/.test(nueva)) {
    return NextResponse.json(
      { error: "La nueva contraseña debe tener mínimo 10 caracteres, con letras y números." },
      { status: 400 }
    );
  }
  if (nueva === actual) {
    return NextResponse.json({ error: "La nueva contraseña debe ser distinta." }, { status: 400 });
  }

  const resultado = await getPool().query("SELECT password_hash FROM usuarios WHERE email = $1", [
    sesion.email,
  ]);
  const guardado = resultado.rows[0]?.password_hash;
  if (!guardado || !verificarClave(actual, guardado)) {
    return NextResponse.json({ error: "La contraseña actual es incorrecta." }, { status: 401 });
  }

  await getPool().query(
    "UPDATE usuarios SET password_hash = $1, debe_cambiar = false WHERE email = $2",
    [hashClave(nueva), sesion.email]
  );
  const respuesta = NextResponse.json({ ok: true });
  respuesta.cookies.set(COOKIE_SESION, crearToken(sesion.email, false), opcionesCookie());
  return respuesta;
}
