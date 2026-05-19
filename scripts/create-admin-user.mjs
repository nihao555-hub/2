/**
 * One-off: create admin user via Supabase Auth signUp.
 * Usage: node scripts/create-admin-user.mjs [email] [password]
 */
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  const raw = readFileSync(path, "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return env;
}

const env = loadEnvLocal();
const url = env.VITE_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY;
const email = process.argv[2] ?? "admin@olink.co";
const password = process.argv[3] ?? "OlinkAdmin2026!";

if (!url || !anonKey) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

const sb = createClient(url, anonKey);

const { data, error } = await sb.auth.signUp({
  email,
  password,
  options: { emailRedirectTo: undefined },
});

if (error) {
  console.error("signUp failed:", error.message);
  process.exit(1);
}

if (data.user) {
  console.log("User id:", data.user.id);
  console.log("Email:", data.user.email);
  console.log("Session:", data.session ? "yes (can login now)" : "no (email confirmation may be required)");
}

console.log("\nLogin at http://localhost:5173/admin/login");
console.log("Email:", email);
console.log("Password:", password);
