#!/usr/bin/env node
/**
 * 使用 GrsAI「gpt-image-2」生成品牌配图并写入 public/generated/
 * 与 src/app/assets/brandImages.ts 中的 primary 路径一致。
 *
 * 不要在仓库中提交 API Key。在项目根目录创建 .env.local：
 *   GRSAI_API_KEY=你的密钥
 *   GRSAI_API_HOST=https://grsai.dakka.com.cn
 * 海外节点可改为：https://grsaiapi.com
 *
 * 运行：npm run generate:images
 * 仅生成一张（节省额度）：node scripts/generate-images.mjs services-hero.jpg
 *
 * PowerShell 示例：
 *   $env:GRSAI_API_KEY="sk-..."; npm run generate:images
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "generated");

function loadDotEnv() {
  for (const name of [".env.local", ".env"]) {
    const p = path.join(ROOT, name);
    if (!fs.existsSync(p)) continue;
    const text = fs.readFileSync(p, "utf8");
    for (let line of text.split("\n")) {
      line = line.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq <= 0) continue;
      const key = line.slice(0, eq).trim();
      let val = line.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = val;
    }
    break;
  }
}

loadDotEnv();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function extractTaskId(bodyText) {
  const trimmed = bodyText.trim();
  const tryParse = (s) => {
    try {
      const j = JSON.parse(s);
      const id = j?.data?.id ?? j?.id;
      if (id && typeof id === "string") return id;
    } catch {
      return null;
    }
    return null;
  };
  let id = tryParse(trimmed);
  if (id) return id;
  for (const line of trimmed.split("\n")) {
    const t = line.trim();
    if (!t) continue;
    id = tryParse(t);
    if (id) return id;
  }
  return null;
}

async function createDrawingTask(apiKey, host, payload) {
  const url = `${host.replace(/\/$/, "")}/v1/draw/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`draw/completions HTTP ${res.status}: ${text.slice(0, 500)}`);
  }
  const id = extractTaskId(text);
  if (id) return id;
  throw new Error(`无法解析任务 id，响应片段：${text.slice(0, 800)}`);
}

async function pollResult(apiKey, host, id) {
  const url = `${host.replace(/\/$/, "")}/v1/draw/result`;
  const maxAttempts = 90;
  for (let i = 0; i < maxAttempts; i++) {
    await sleep(2000);
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ id }),
    });
    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      continue;
    }
    if (json.code !== 0 || !json.data) {
      continue;
    }
    const d = json.data;
    if (d.status === "succeeded" && d.results?.[0]?.url) {
      return d.results[0].url;
    }
    if (d.status === "failed") {
      throw new Error(
        `生成失败: ${d.failure_reason || ""} ${d.error || ""}`.trim(),
      );
    }
  }
  throw new Error("轮询超时（请稍后重试或检查任务 id）");
}

async function downloadFile(imageUrl, destPath) {
  const res = await fetch(imageUrl);
  if (!res.ok) throw new Error(`下载图片失败 HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
}

/** 文件名须与 src/app/assets/brandImages.ts 中 primary 一致 */
const JOBS = [
  {
    file: "services-hero.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic cinematic hero background for enterprise website: China-Thailand cross-border business and consulting theme, subtle abstract partnership imagery, Bangkok skyline bokeh at dusk, deep navy blue and indigo tones, glass office light streaks, premium corporate mood, soft vignette, generous negative space for UI overlay, no text, no watermark, no logos",
  },
  {
    file: "home-hero.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic editorial photograph: diverse Asian and Western business executives in a sleek glass conference room, Bangkok skyline at dusk through windows, deep navy blue suits with subtle gold accents, professional corporate mood, high-end photography, no text, no watermark",
  },
  {
    file: "home-dilemma.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic thoughtful Asian businessman at modern desk, subtle concern expression, cool blue cinematic grading, shallow depth of field, contemporary office, magazine editorial style, no text",
  },
  {
    file: "home-ecosystem.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic business handshake between two professionals in suits, bright contemporary office soft bokeh background, partnership mood, neutral colors with slight warmth, no logos, no text",
  },
  {
    file: "office-thailand.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic modern corporate office interior in Southeast Asia, minimalist desks, plants, warm ambient lighting, architectural photography, empty of people, no text",
  },
  {
    file: "team-hero.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic diverse professionals collaborating around laptop in bright open-plan office, natural light, casual business attire, energetic inclusive mood, no logos, no text",
  },
  {
    file: "team-about-bg.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic wide cinematic photograph for website hero background: five diverse Asian business professionals standing together in a bright modern glass office, looking at a large screen presentation, natural daylight, warm professional smiles, navy suits with subtle gold accents, Bangkok high-rise skyline softly visible through windows, shallow depth of field, rich detail and recognizable faces and office environment, premium corporate editorial style, centered composition with space for text overlay, no text, no watermark, no logos",
  },
  {
    file: "case-manufacturing.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic electronics factory floor in Thailand, engineers in safety vests near automated assembly line, clean lighting, documentary industrial style, no text",
  },
  {
    file: "case-retail.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic elegant cosmetics retail store interior, bright shelving, soft spotlighting, shopper silhouettes softly blurred, Bangkok mall aesthetic hints, no readable brand logos",
  },
  {
    file: "case-saas.jpg",
    aspectRatio: "1024x1024",
    prompt:
      "Photorealistic laptop on wooden desk showing abstract dashboard charts without readable text, blue UI glow, shallow depth of field, startup office night atmosphere, city lights bokeh in window, no text overlay",
  },
];

async function main() {
  const apiKey = process.env.GRSAI_API_KEY;
  const host = process.env.GRSAI_API_HOST || "https://grsai.dakka.com.cn";

  if (!apiKey) {
    console.error(
      "缺少 GRSAI_API_KEY。请在根目录 .env.local 配置，或先在终端导出该变量。",
    );
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const onlyFile = process.argv[2]?.trim();
  const jobs = onlyFile
    ? JOBS.filter((j) => j.file === onlyFile)
    : JOBS;
  if (onlyFile && jobs.length === 0) {
    console.error(`未找到任务：${onlyFile}（可用文件名见 JOBS 列表）`);
    process.exit(1);
  }

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    const dest = path.join(OUT_DIR, job.file);
    console.log(`\n[${i + 1}/${jobs.length}] ${job.file}`);
    const payload = {
      model: "gpt-image-2",
      prompt: job.prompt,
      aspectRatio: job.aspectRatio,
      webHook: "-1",
      shutProgress: false,
      quality: "medium",
    };

    const id = await createDrawingTask(apiKey, host, payload);
    console.log(`  task id: ${id}`);
    const imageUrl = await pollResult(apiKey, host, id);
    console.log(`  downloading…`);
    await downloadFile(imageUrl, dest);
    console.log(`  saved → public/generated/${job.file}`);
    if (i < jobs.length - 1) await sleep(2500);
  }

  console.log("\n全部完成。刷新站点即可优先加载本地图。");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
