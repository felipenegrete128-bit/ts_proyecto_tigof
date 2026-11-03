import { randomBytes } from "node:crypto";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

// Crea el usuario con una contraseña temporal aleatoria que debe cambiarse en el primer ingreso.
async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error("Uso: npx tsx scripts/crear-usuario.ts correo@dominio");

  const { getPool } = await import("../lib/db");
  const { hashClave } = await import("../lib/auth");
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      email TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      debe_cambiar BOOLEAN NOT NULL DEFAULT true,
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  const temporal = randomBytes(9).toString("base64url") + "7a";
  const r = await pool.query(
    `INSERT INTO usuarios (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING`,
    [email, hashClave(temporal)]
  );
  if (r.rowCount === 0) {
    console.log(`El usuario ${email} ya existe; no se modificó.`);
  } else {
    console.log(`Usuario: ${email}\nContraseña temporal: ${temporal}`);
  }
  await pool.end();
}

main().catch((e) => {
  console.error("ERROR:", e.message);
  process.exit(1);
});
