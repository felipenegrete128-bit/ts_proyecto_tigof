import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);
const filas = await sql`SELECT * FROM users`;
console.log(filas)
