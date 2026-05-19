/**
 * Batch-generate O-Link decorative PNGs via OpenAI Images API (gpt-image-1).
 *
 * Usage:
 *   set OPENAI_API_KEY=sk-...
 *   npm run generate:decor
 *   node scripts/generate-decor-batch.mjs --only team,enterprises
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "../public/assets/decor");

const MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1";

const JOBS = [
  {
    file: "decor-home-stages.png",
    prompt:
      "Minimal line-art: three ascending steps for business growth stages, navy #1c2640 and gold #c1a067, thin strokes, white background, no text, B2B website corner decoration",
  },
  {
    file: "decor-services.png",
    prompt:
      "Abstract network mesh connected nodes, minimalist line art navy and gold, white background, no text, corporate services decorative asset",
  },
  {
    file: "decor-cases.png",
    prompt:
      "Minimal trophy and upward chart line art, navy and gold, white background, no text, case studies success decoration",
  },
  {
    file: "decor-contact.png",
    prompt:
      "Elegant bridge between two shores, China-Thailand partnership metaphor, minimal navy gold line art, white background, no text",
  },
  {
    file: "decor-team.png",
    prompt:
      "Diverse professional team silhouettes in a circle, minimal line art navy #1c2640 gold accents, white background, no faces detail, no text, about us page decoration",
  },
  {
    file: "decor-enterprises.png",
    prompt:
      "Factory buildings and supply chain boxes connected by lines, minimal isometric line art navy gold, white background, no text, enterprise catalog decoration",
  },
  {
    file: "decor-dilemma.png",
    prompt:
      "Five small obstacle icons in a row (network, location pin, shield, chart down, document), minimal line art navy gold, white background, no text, business challenges section decor",
  },
  {
    file: "decor-eco.png",
    prompt:
      "Circular ecosystem loop with arrows and nodes, minimal line art navy gold, white background, no text, business ecosystem decorative illustration",
  },
  {
    file: "decor-not-found.png",
    prompt:
      "Friendly lost compass and dotted path, minimal line art navy gold, white background, no text, 404 page playful corporate decoration",
  },
];

async function generateOne({ file, prompt }) {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) throw new Error("OPENAI_API_KEY is required");

  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      size: "1024x1024",
      n: 1,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`${file}: ${res.status} ${err}`);
  }

  const json = await res.json();
  const b64 = json.data?.[0]?.b64_json;
  const url = json.data?.[0]?.url;
  if (b64) {
    fs.writeFileSync(path.join(OUT_DIR, file), Buffer.from(b64, "base64"));
    return;
  }
  if (url) {
    const img = await fetch(url);
    fs.writeFileSync(path.join(OUT_DIR, file), Buffer.from(await img.arrayBuffer()));
    return;
  }
  throw new Error(`${file}: no image in response`);
}

function parseOnlyArg() {
  const idx = process.argv.indexOf("--only");
  if (idx === -1) return null;
  const raw = process.argv[idx + 1] ?? "";
  return raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const only = parseOnlyArg();
  const jobs = only
    ? JOBS.filter((j) => only.some((k) => j.file.includes(k)))
    : JOBS;

  if (jobs.length === 0) {
    console.error("No jobs matched --only filter");
    process.exit(1);
  }

  for (const job of jobs) {
    process.stdout.write(`Generating ${job.file}… `);
    await generateOne(job);
    process.stdout.write("ok\n");
  }
  console.log(`Done. ${jobs.length} file(s) in ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
