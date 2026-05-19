/**
 * Prints seed SQL in chunks for manual/MCP apply.
 * Prefer: npx tsx scripts/generate-seed-sql.ts then apply supabase/seed.generated.sql in SQL editor.
 */
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const sql = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "supabase", "seed.generated.sql"),
  "utf8",
);
const stmts = sql
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("--"));

console.log(JSON.stringify({ count: stmts.length, statements: stmts }));
