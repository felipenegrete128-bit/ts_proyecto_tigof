import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { valoresRegistro } from "@/lib/registros";

type Fila = Record<string, unknown>;
type Cuerpo = { propias?: Fila[] };

export async function GET() {
  try {
    const cliente = await getPool().connect();
    try {
      const resultado = await cliente.query(
        `SELECT 
          numero_consecutivo,
          item,
          fecha_registro,
          fecha_salida,
          placa_vehiculo,
          tipo_vehiculo,
          propiedad,
          nombre_conductor,
          hora_registro,
          hora_salida,
          peso_entrada,
          peso_salida,
          peso_neto,
          sobre_peso,
          sobre_peso_ton,
          rango,
          tarifa,
          facturacion
        FROM registros_placas_propias
        ORDER BY fecha_registro DESC, hora_registro DESC`
      );
      
      return NextResponse.json({
        registros: resultado.rows,
        total: resultado.rows.length,
      });
    } finally {
      cliente.release();
    }
  } catch (error) {
    console.error("Error al obtener registros:", error);
    return NextResponse.json(
      { error: "No fue posible obtener los registros de la base de datos." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let cuerpo: Cuerpo;
  try {
    cuerpo = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido." }, { status: 400 });
  }

  if (!cuerpo || !Array.isArray(cuerpo.propias)) {
    return NextResponse.json({ error: "Datos incompletos." }, { status: 400 });
  }

  const lotes: (string | number | null)[][] = [];
  let omitidas = 0;
  try {
    for (const [indice, fila] of cuerpo.propias.entries()) {
      if (!fila || typeof fila !== "object" || Array.isArray(fila)) {
        return NextResponse.json({ error: `Fila ${indice + 1} inválida.` }, { status: 400 });
      }
      if (!String(fila["Numero Consecutivo"] ?? "").trim()) {
        omitidas++;
        continue;
      }
      lotes.push(valoresRegistro(fila, indice));
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Datos inválidos." },
      { status: 400 }
    );
  }

  try {
    const cliente = await getPool().connect();
    try {
      await cliente.query("BEGIN");
      for (const valores of lotes) {
        await cliente.query(
          `INSERT INTO registros_placas_propias (
             numero_consecutivo, item, fecha_registro, fecha_salida, placa_vehiculo,
             tipo_vehiculo, propiedad, nombre_conductor, hora_registro, hora_salida,
             peso_entrada, peso_salida, peso_neto, sobre_peso, sobre_peso_ton,
             rango, tarifa, facturacion
           ) VALUES (
             $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
             $11, $12, $13, $14, $15, $16, $17, $18
           )
           ON CONFLICT (numero_consecutivo)
           DO UPDATE SET item = EXCLUDED.item, fecha_registro = EXCLUDED.fecha_registro,
             fecha_salida = EXCLUDED.fecha_salida, placa_vehiculo = EXCLUDED.placa_vehiculo,
             tipo_vehiculo = EXCLUDED.tipo_vehiculo, propiedad = EXCLUDED.propiedad,
             nombre_conductor = EXCLUDED.nombre_conductor, hora_registro = EXCLUDED.hora_registro,
             hora_salida = EXCLUDED.hora_salida, peso_entrada = EXCLUDED.peso_entrada,
             peso_salida = EXCLUDED.peso_salida, peso_neto = EXCLUDED.peso_neto,
             sobre_peso = EXCLUDED.sobre_peso, sobre_peso_ton = EXCLUDED.sobre_peso_ton,
             rango = EXCLUDED.rango, tarifa = EXCLUDED.tarifa, facturacion = EXCLUDED.facturacion`,
          valores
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