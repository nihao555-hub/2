import fs from "node:fs";

const s = fs.readFileSync("src/i18n/locales/en.ts", "utf8");
const lines = s.split(/\n/);
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (/[\uFFFD]/.test(l)) console.log("U+FFFD", i + 1, l);
  if (/:\s*"[^"]*$/.test(l) && !l.trim().endsWith(",")) console.log("unclosed?", i + 1, l);
  if (/needs\?/.test(l) || /\?,\s*$/.test(l)) console.log("broken", i + 1, l);
}
