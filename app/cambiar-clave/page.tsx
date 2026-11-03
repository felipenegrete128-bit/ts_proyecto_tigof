"use client";

import { useState } from "react";

export default function CambiarClave() {
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    if (datos.get("nueva") !== datos.get("confirmar")) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }
    setEnviando(true);
    setError(null);
    const respuesta = await fetch("/api/auth/cambiar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actual: datos.get("actual"), nueva: datos.get("nueva") }),
    });
    if (!respuesta.ok) {
      setError((await respuesta.json()).error);
      setEnviando(false);
      return;
    }
    window.location.href = "/";
  }

  const campo = "mt-1 rounded-lg border border-gray-300 px-3 py-2";
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold">Cambiar contraseña</h1>
        <p className="text-sm text-gray-600">
          Por seguridad debes definir una contraseña nueva antes de continuar
          (mínimo 10 caracteres, con letras y números).
        </p>
        <label className="flex flex-col text-sm">
          Contraseña actual
          <input name="actual" type="password" required autoComplete="current-password" className={campo} />
        </label>
        <label className="flex flex-col text-sm">
          Contraseña nueva
          <input name="nueva" type="password" required minLength={10} autoComplete="new-password" className={campo} />
        </label>
        <label className="flex flex-col text-sm">
          Confirmar contraseña nueva
          <input name="confirmar" type="password" required minLength={10} autoComplete="new-password" className={campo} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={enviando} className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
          {enviando ? "Guardando..." : "Cambiar contraseña"}
        </button>
      </form>
    </main>
  );
}
