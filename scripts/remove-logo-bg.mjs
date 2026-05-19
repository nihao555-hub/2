/**
 * Remove dark navy background from O-Link logo → transparent PNG.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const input = path.join(__dirname, "../public/olink-logo.png");
const output = path.join(__dirname, "../public/olink-logo.png");

/** Treat pixels close to header navy / logo plate as transparent. */
function isBackground(r, g, b, a) {
  if (a < 10) return true;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (lum < 42) return true;
  const dr = r - 11;
  const dg = g - 15;
  const db = b - 25;
  if (dr * dr + dg * dg + db * db < 900) return true;
  if (r < 55 && g < 60 && b < 75 && lum < 58) return true;
  return false;
}

const { data, info } = await sharp(input)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

for (let i = 0; i < data.length; i += 4) {
  const r = data[i];
  const g = data[i + 1];
  const b = data[i + 2];
  const a = data[i + 3];
  if (isBackground(r, g, b, a)) {
    data[i + 3] = 0;
  }
}

await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .png()
  .toFile(output + ".tmp");

fs.renameSync(output + ".tmp", output);
console.log(`Transparent logo: ${output} (${info.width}x${info.height})`);
