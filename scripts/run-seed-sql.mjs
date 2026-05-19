/**
 * Apply supabase/seed.generated.sql via Supabase REST (requires service role).
 * Or sign in as admin and use authenticated client — this script uses service role only.
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv() {
  const env = {};
  for (const line of readFileSync(join(root, ".env"), "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

async function main() {
  const env = loadEnv();
  const url = env.VITE_SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("Set SUPABASE_SERVICE_ROLE_KEY in .env (Dashboard → Settings → API)");
    process.exit(1);
  }

  const sb = createClient(url, key, { auth: { persistSession: false } });
  const sqlPath = join(root, "supabase", "seed.generated.sql");
  const lines = readFileSync(sqlPath, "utf8").split(/\n/).map((l) => l.trim()).filter(Boolean);

  for (const stmt of lines) {
    if (stmt.startsWith("DELETE")) {
      const table = stmt.match(/FROM public\.(\w+)/)?.[1];
      if (!table) continue;
      const { error } = await sb.from(table).delete().gte("created_at", "1970-01-01");
      if (error) throw new Error(`${stmt}: ${error.message}`);
      console.log("✓", stmt);
      continue;
    }
    if (stmt.startsWith("INSERT INTO public.enterprise_catalog")) {
      const m = stmt.match(/VALUES \('(\w+)', (\d+), true, '([^']*)', '([^']*)', '([^']*)', ARRAY\[([^\]]*)\]::text\[\], '([^']*)'\)/);
      if (!m) throw new Error("parse enterprise: " + stmt.slice(0, 80));
      const segments = m[6] ? m[6].split(",").map((s) => s.trim().replace(/^'|'$/g, "")) : [];
      const { error } = await sb.from("enterprise_catalog").insert({
        locale: m[1],
        sort_order: Number(m[2]),
        published: true,
        name: m[3],
        region: m[4],
        industry: m[5],
        segments,
        summary: m[7],
      });
      if (error) throw new Error(error.message);
      console.log("✓ catalog", m[3].slice(0, 24));
      continue;
    }
    if (stmt.startsWith("INSERT INTO public.case_studies")) {
      const jsonStart = stmt.indexOf("'{") + 1;
      const jsonEnd = stmt.lastIndexOf("}'::jsonb");
      const json = stmt.slice(jsonStart, jsonEnd);
      const locale = stmt.match(/VALUES \('(\w+)'/)?.[1];
      const sort = Number(stmt.match(/', (\d+), true/)?.[1] ?? 0);
      const { error } = await sb.from("case_studies").insert({
        locale,
        sort_order: sort,
        published: true,
        content: JSON.parse(json),
      });
      if (error) throw new Error(error.message);
      console.log("✓ case", locale, sort);
    }
  }
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
