/** Reads supabase/seed-cases-bulk.sql — run output through Supabase SQL editor or MCP execute_sql */
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const sql = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "supabase", "seed-cases-bulk.sql"),
  "utf8",
);
process.stdout.write(sql);
