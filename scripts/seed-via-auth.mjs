/**
 * Seed catalog + cases using admin session (anon key + signIn).
 * Usage: node scripts/seed-via-auth.mjs
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { resolve } from "path";

function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    try {
      const raw = readFileSync(resolve(process.cwd(), name), "utf8");
      const env = {};
      for (const line of raw.split(/\r?\n/)) {
        const t = line.trim();
        if (!t || t.startsWith("#")) continue;
        const i = t.indexOf("=");
        if (i < 0) continue;
        env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
      }
      return env;
    } catch {
      /* try next */
    }
  }
  throw new Error("No .env or .env.local");
}

const env = loadEnv();
const url = env.VITE_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY;
const email = process.env.ADMIN_EMAIL ?? "admin@olink.co";
const password = process.env.ADMIN_PASSWORD ?? "OlinkAdmin2026!";

if (!url || !anonKey) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY");
  process.exit(1);
}

const sb = createClient(url, anonKey);

const { error: authErr } = await sb.auth.signInWithPassword({ email, password });
if (authErr) {
  console.error("Login failed:", authErr.message);
  process.exit(1);
}
console.log("Logged in as", email);

const cases = JSON.parse(readFileSync(resolve(process.cwd(), "supabase/seed-cases.json"), "utf8"));

// Regenerate catalog from seed.generated.sql enterprise lines via tsx is heavy; use known seed file
const { execSync } = await import("child_process");
execSync("npx --yes tsx scripts/generate-seed-sql.ts", { stdio: "inherit" });

const sql = readFileSync(resolve(process.cwd(), "supabase/seed.generated.sql"), "utf8");
const catalogInserts = sql
  .split("\n")
  .filter((l) => l.startsWith("INSERT INTO public.enterprise_catalog"));

await sb.from("case_studies").delete().gte("sort_order", -1);
await sb.from("enterprise_catalog").delete().gte("sort_order", -1);

for (const line of catalogInserts) {
  const m = line.match(
    /VALUES \('(\w+)', (\d+), true, '((?:''|[^'])*)', '((?:''|[^'])*)', '((?:''|[^'])*)', ARRAY\[([^\]]*)\]::text\[\], '((?:''|[^'])*)'\)/,
  );
  if (!m) {
    console.warn("Skip parse:", line.slice(0, 60));
    continue;
  }
  const unesc = (s) => s.replace(/''/g, "'");
  const segments = m[6]
    ? m[6].split(",").map((s) => unesc(s.trim().replace(/^'|'$/g, "")))
    : [];
  const { error } = await sb.from("enterprise_catalog").insert({
    locale: m[1],
    sort_order: Number(m[2]),
    published: true,
    name: unesc(m[3]),
    region: unesc(m[4]),
    industry: unesc(m[5]),
    segments,
    summary: unesc(m[7]),
  });
  if (error) throw new Error(`catalog: ${error.message}`);
}
console.log(`✓ enterprise_catalog: ${catalogInserts.length}`);

const { error: caseErr } = await sb.from("case_studies").insert(cases);
if (caseErr) throw new Error(`cases: ${caseErr.message}`);
console.log(`✓ case_studies: ${cases.length}`);

console.log("Seed complete.");
