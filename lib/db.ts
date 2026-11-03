import { Pool } from "pg";

const globalDb = globalThis as unknown as { pool?: Pool };

function crearPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("Falta la variable de entorno DATABASE_URL.");
  }
  return new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
}

// Se reutiliza el pool entre recargas en desarrollo.
export function getPool(): Pool {
  globalDb.pool ??= crearPool();
  return globalDb.pool;
}

export async function asegurarTabla(): Promise<void> {
  await getPool().query(`
    CREATE TABLE IF NOT EXISTS registros_bascula (
      numero_consecutivo TEXT PRIMARY KEY,
      estado TEXT NOT NULL CHECK (estado IN ('propia', 'revision')),
      datos JSONB NOT NULL,
      actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}
