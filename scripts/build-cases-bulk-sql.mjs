import { readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rows = JSON.parse(readFileSync(join(root, "supabase/seed-cases.json"), "utf8"));
const payload = JSON.stringify(rows).replace(/'/g, "''");

const q = `DELETE FROM public.case_studies;
INSERT INTO public.case_studies (locale, sort_order, published, content)
SELECT r.locale, r.sort_order, r.published, r.content
FROM jsonb_to_recordset('${payload}'::jsonb) AS r(
  locale text,
  sort_order int,
  published boolean,
  content jsonb
);`;

writeFileSync(join(root, "supabase/seed-cases-bulk.sql"), q, "utf8");
console.log("bytes:", q.length);
