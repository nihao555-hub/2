import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import zh from "../src/i18n/locales/zh";
import en from "../src/i18n/locales/en";
import th from "../src/i18n/locales/th";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "supabase", "seed-cases.json");

const rows: { locale: string; sort_order: number; published: boolean; content: object }[] = [];

for (const { id, dict } of [
  { id: "zh", dict: zh },
  { id: "en", dict: en },
  { id: "th", dict: th },
] as const) {
  for (const [i, c] of (dict.casesPage.showcases ?? []).entries()) {
    rows.push({ locale: id, sort_order: i, published: true, content: c });
  }
}

writeFileSync(out, JSON.stringify(rows), "utf8");
console.log(`Wrote ${rows.length} cases to ${out}`);
