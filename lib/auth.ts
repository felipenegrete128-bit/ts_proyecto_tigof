import { randomBytes, scryptSync, timingSafeEqual, createHmac } from "node:crypto";

export const COOKIE_SESION = "sesion";
export const DURACION_SESION_S = 60 * 60 * 8;

export type Sesion = { email: string; cambiarClave: boolean; exp: number };

export function hashClave(clave: string): string {
  const sal = randomBytes(16).toString("hex");
  return `${sal}:${scryptSync(clave, sal, 64).toString("hex")}`;
}

export function verificarClave(clave: string, guardado: string): boolean {
  const [sal, hash] = guardado.split(":");
  if (!sal || !hash) return false;
  const calculado = scryptSync(clave, sal, 64);
  const esperado = Buffer.from(hash, "hex");
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}

function secreto(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("Falta SESSION_SECRET (mínimo 32 caracteres).");
  }
  return s;
}

function firmar(payload: string): string {
  return createHmac("sha256", secreto()).update(payload).digest("base64url");
}

export function crearToken(email: string, cambiarClave: boolean): string {
  const exp = Math.floor(Date.now() / 1000) + DURACION_SESION_S;
  const payload = Buffer.from(JSON.stringify({ email, cambiarClave, exp })).toString("base64url");
  return `${payload}.${firmar(payload)}`;
}

export function leerToken(token: string | undefined): Sesion | null {
  if (!token) return null;
  const [payload, firma] = token.split(".");
  if (!payload || !firma) return null;
  const esperada = Buffer.from(firmar(payload));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null;
  try {
    const sesion = JSON.parse(Buffer.from(payload, "base64url").toString()) as Sesion;
    return sesion.exp > Date.now() / 1000 ? sesion : null;
  } catch {
    return null;
  }
}

export function opcionesCookie() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_SESION_S,
  };
}
