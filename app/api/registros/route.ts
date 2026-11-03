import { NextResponse } from "next/server";
import { asegurarTabla, getPool } from "@/lib/db";

type Fila = Record<string, unknown>;
type Cuerpo = { propias?: Fila[]; revision?: Fila[]; columnaConsecutivo?: string };

export async function POST(request: Request) {
  let cuerpo: Cuerpo;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido." }, { status: 400 });
  }

  const { propias, revision, columnaConsecutivo } = cuerpo;
  if (
    !Array.isArray(propias) ||
    !Array.isArray(revision) ||
    typeof columnaConsecutivo !== "string"
  ) {
    return NextResponse.json({ error: "Datos incompletos." }, { status: 400 });
  }

  const lotes: { estado: string; fila: Fila; consecutivo: string }[] = [];
  let omitidas = 0;
  for (const [estado, filas] of [["propia", propias], ["revision", revision]] as const) {
    const campo = estado === "propia" ? "Numero Consecutivo" : columnaConsecutivo;
    for (const fila of filas) {
      const consecutivo = String(fila?.[campo] ?? "").trim();
      if (consecutivo) lotes.push({ estado, fila, consecutivo });
      else omitidas++;
    }
  }

  try {
    await asegurarTabla();
    const cliente = await getPool().connect();
    try {
      await cliente.query("BEGIN");
      for (const { estado, fila, consecutivo } of lotes) {
        await cliente.query(
          `INSERT INTO registros_bascula (numero_consecutivo, estado, datos)
           VALUES ($1, $2, $3)
           ON CONFLICT (numero_consecutivo)
           DO UPDATE SET estado = EXCLUDED.estado, datos = EXCLUDED.datos, actualizado_en = now()`,
          [consecutivo, estado, JSON.stringify(fila)]
        );
      }
      await cliente.query("COMMIT");
    } catch (error) {
      await cliente.query("ROLLBACK");
      throw error;
    } finally {
      cliente.release();
    }
    return NextResponse.json({ guardados: lotes.length, omitidas });
  } catch (error) {
    console.error("Error al guardar registros:", error);
    return NextResponse.json(
      { error: "No fue posible guardar en la base de datos." },
      { status: 500 }
    );
  }
}
