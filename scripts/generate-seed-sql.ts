import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import zh from "../src/i18n/locales/zh";
import en from "../src/i18n/locales/en";
import th from "../src/i18n/locales/th";

const outPath = join(dirname(fileURLToPath(import.meta.url)), "..", "supabase", "seed.generated.sql");
const lines: string[] = [];
const log = (s: string) => lines.push(s);

const LOCALES = [
  { id: "zh", dict: zh },
  { id: "en", dict: en },
  { id: "th", dict: th },
] as const;

function esc(s: string) {
  return s.replace(/'/g, "''");
}

function arrSql(segments: string[]) {
  const inner = segments.map((s) => `'${esc(s)}'`).join(",");
  return `ARRAY[${inner}]::text[]`;
}

log("DELETE FROM public.case_studies;");
log("DELETE FROM public.enterprise_catalog;");

for (const { id, dict } of LOCALES) {
  const rows = dict.enterprisePage.rows ?? [];
  for (let i = 0; i < rows.length; i++) {
    const e = rows[i];
    log(
      `INSERT INTO public.enterprise_catalog (locale, sort_order, published, name, region, industry, segments, summary) VALUES ('${id}', ${i}, true, '${esc(e.name)}', '${esc(e.region)}', '${esc(e.industry)}', ${arrSql(e.segments)}, '${esc(e.summary)}');`,
    );
  }
}

for (const { id, dict } of LOCALES) {
  const showcases = dict.casesPage.showcases ?? [];
  for (let i = 0; i < showcases.length; i++) {
    const json = JSON.stringify(showcases[i]).replace(/'/g, "''");
    log(
      `INSERT INTO public.case_studies (locale, sort_order, published, content) VALUES ('${id}', ${i}, true, '${json}'::jsonb);`,
    );
  }
}

writeFileSync(outPath, lines.join("\n") + "\n", "utf8");
console.log(`Wrote ${lines.length} statements to ${outPath}`);
