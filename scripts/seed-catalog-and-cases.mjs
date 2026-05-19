/**
 * Seed enterprise_catalog + case_studies from locale TS modules (zh / en / th).
 * Requires VITE_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env (service role bypasses RLS).
 *
 * Usage: node scripts/seed-catalog-and-cases.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function loadEnv() {
  const path = join(root, ".env");
  const raw = readFileSync(path, "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

/** Minimal eval: import zh/en/th default exports via dynamic import */
async function loadLocale(id) {
  const mod = await import(join(root, `src/i18n/locales/${id}.ts`));
  return mod.default;
}

async function main() {
  const env = loadEnv();
  const url = env.VITE_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
    process.exit(1);
  }

  const sb = createClient(url, serviceKey, { auth: { persistSession: false } });

  const locales = ["zh", "en", "th"];
  const catalogRows = [];
  const caseRows = [];

  for (const locale of locales) {
    const dict = await loadLocale(locale);
    const enterprises = dict.enterprisePage?.rows ?? [];
    enterprises.forEach((e, i) => {
      catalogRows.push({
        locale,
        sort_order: i,
        published: true,
        name: e.name,
        region: e.region,
        industry: e.industry,
        segments: e.segments,
        summary: e.summary,
      });
    });

    const showcases = dict.casesPage?.showcases ?? [];
    showcases.forEach((c, i) => {
      caseRows.push({
        locale,
        sort_order: i,
        published: true,
        content: c,
      });
    });
  }

  const { error: delCat } = await sb.from("enterprise_catalog").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (delCat) console.warn("clear enterprise_catalog:", delCat.message);

  const { error: delCase } = await sb.from("case_studies").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  if (delCase) console.warn("clear case_studies:", delCase.message);

  if (catalogRows.length) {
    const { error } = await sb.from("enterprise_catalog").insert(catalogRows);
    if (error) {
      console.error("insert enterprise_catalog:", error.message);
      process.exit(1);
    }
    console.log(`Inserted ${catalogRows.length} enterprise_catalog rows`);
  }

  if (caseRows.length) {
    const { error } = await sb.from("case_studies").insert(caseRows);
    if (error) {
      console.error("insert case_studies:", error.message);
      process.exit(1);
    }
    console.log(`Inserted ${caseRows.length} case_studies rows`);
  }

  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
