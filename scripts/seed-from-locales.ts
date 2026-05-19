/**
 * Seed enterprise_catalog + case_studies from i18n locale modules.
 * Run: npx tsx scripts/seed-from-locales.ts
 * Requires VITE_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in .env
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import zh from "../src/i18n/locales/zh";
import en from "../src/i18n/locales/en";
import th from "../src/i18n/locales/th";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function loadEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of readFileSync(join(root, ".env"), "utf8").split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

const LOCALES = [
  { id: "zh" as const, dict: zh },
  { id: "en" as const, dict: en },
  { id: "th" as const, dict: th },
];

async function main() {
  const env = loadEnv();
  const url = env.VITE_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY ?? env.VITE_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    console.error("Add SUPABASE_SERVICE_ROLE_KEY to .env (Supabase → Settings → API → service_role)");
    process.exit(1);
  }

  const sb = createClient(url, serviceKey, { auth: { persistSession: false } });

  const catalogRows: Array<{
    locale: string;
    sort_order: number;
    published: boolean;
    name: string;
    region: string;
    industry: string;
    segments: string[];
    summary: string;
  }> = [];

  const caseRows: Array<{
    locale: string;
    sort_order: number;
    published: boolean;
    content: object;
  }> = [];

  for (const { id, dict } of LOCALES) {
    const ep = dict.enterprisePage as { rows?: typeof catalogRows };
    for (const [i, e] of (ep.rows ?? []).entries()) {
      catalogRows.push({
        locale: id,
        sort_order: i,
        published: true,
        name: e.name,
        region: e.region,
        industry: e.industry,
        segments: e.segments,
        summary: e.summary,
      });
    }

    const cp = dict.casesPage as { showcases?: object[] };
    for (const [i, c] of (cp.showcases ?? []).entries()) {
      caseRows.push({
        locale: id,
        sort_order: i,
        published: true,
        content: c as object,
      });
    }
  }

  const { error: e1 } = await sb.from("enterprise_catalog").delete().gte("sort_order", -1);
  if (e1) console.warn("clear catalog:", e1.message);

  const { error: e2 } = await sb.from("case_studies").delete().gte("sort_order", -1);
  if (e2) console.warn("clear cases:", e2.message);

  if (catalogRows.length) {
    const { error } = await sb.from("enterprise_catalog").insert(catalogRows);
    if (error) throw new Error(`enterprise_catalog: ${error.message}`);
    console.log(`✓ enterprise_catalog: ${catalogRows.length} rows`);
  }

  if (caseRows.length) {
    const { error } = await sb.from("case_studies").insert(caseRows);
    if (error) throw new Error(`case_studies: ${error.message}`);
    console.log(`✓ case_studies: ${caseRows.length} rows`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
