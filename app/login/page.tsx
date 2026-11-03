"use client";

import { useState } from "react";

export default function Login() {
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    const datos = new FormData(e.currentTarget);
    const respuesta = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: datos.get("email"), clave: datos.get("clave") }),
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) {
      setError(resultado.error);
      setEnviando(false);
      return;
    }
    window.location.href = resultado.cambiarClave ? "/cambiar-clave" : "/";
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold">Iniciar sesión</h1>
        <label className="flex flex-col text-sm">
          Correo
          <input name="email" type="email" required autoComplete="username" className="mt-1 rounded-lg border border-gray-300 px-3 py-2" />
        </label>
        <label className="flex flex-col text-sm">
          Contraseña
          <input name="clave" type="password" required autoComplete="current-password" className="mt-1 rounded-lg border border-gray-300 px-3 py-2" />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={enviando} className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
          {enviando ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
    </main>
  );
}
