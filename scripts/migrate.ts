import { readFileSync } from "node:fs";
import { Pool } from "pg";

const url = process.env.DATABASE_URL;
if (!url || /<user>|<password>/.test(url)) {
  console.error("Set DATABASE_URL in .env.local with your real Supabase user and password.");
  process.exit(1);
}
const pool = new Pool({ connectionString: url, ssl: sslFor(url) });

function sslFor(u: string) {
  return /localhost|127\.0\.0\.1|\/tmp/.test(u) ? false : { rejectUnauthorized: false };
}

(async () => {
  await pool.query(readFileSync("db/schema.sql", "utf8"));
  const { rows } = await pool.query(
    "select table_name from information_schema.tables where table_schema='ausym' order by 1"
  );
  console.log("Ausym schema ready. Tables:", rows.map((r) => r.table_name).join(", "));
  await pool.end();
})().catch((e) => {
  console.error("Migration failed:", e.message);
  process.exit(1);
});
