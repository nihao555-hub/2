/**
 * One-off: export first page of Illustrator PDF (.ai / misnamed .png) to web PNG.
 * Usage: node scripts/convert-logo.mjs [input.pdf] [output.png]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas } from "canvas";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const input =
  process.argv[2] ??
  "c:\\Users\\EDY\\Documents\\xwechat_files\\wxid_w05mpqwa53hc22_a374\\msg\\file\\2026-05\\o-link logo(1).ai";
const output = process.argv[3] ?? path.join(root, "public", "olink-logo.png");

const data = new Uint8Array(fs.readFileSync(input));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true }).promise;
const page = await doc.getPage(1);
const scale = 3;
const viewport = page.getViewport({ scale });
const canvas = createCanvas(viewport.width, viewport.height);
const ctx = canvas.getContext("2d");

await page.render({ canvasContext: ctx, viewport, canvas }).promise;

const png = canvas.toBuffer("image/png");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, png);

const meta = await import("sharp").then((s) => s.default(output).metadata()).catch(() => null);
console.log(`Wrote ${output} (${png.length} bytes)${meta ? ` ${meta.width}x${meta.height}` : ""}`);
