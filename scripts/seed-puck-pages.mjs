/**
 * Seed default Puck page content for home/services (zh/en/th).
 * Usage: node scripts/seed-puck-pages.mjs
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
const key = env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing Supabase env in .env.local");
  process.exit(1);
}

// Dynamic import of TS defaults not available; inline minimal zh home seed.
const homeZh = {
  root: { props: {} },
  content: [
    {
      type: "HomeHero",
      props: {
        titleLine1: "出海一站式",
        titleLine2: "增长伙伴",
        subtitle: "陪伴企业在泰发展，提供差异化、精准化的专属服务",
        ctaLabel: "了解服务方案",
        ctaHref: "/services",
        imageUrl: "/generated/home-hero.jpg",
        imageFallback:
          "https://images.unsplash.com/photo-1771270759486-1f7703945072?w=1080",
        imageAlt: "Hero",
      },
    },
    {
      type: "TextSection",
      props: {
        eyebrow: "三大阶段，匹配您在泰发展节奏",
        title: "一家专注中泰企业服务的平台型机构",
        body: "根据企业在泰发展阶段，提供差异化、精准化的专属服务，覆盖落地、经营、增长三大核心场景",
        align: "left",
        dark: "light",
      },
    },
    {
      type: "HomeCtaBand",
      props: {
        title: "下一步，对齐您的阶段与增长目标",
        lead: "可先浏览案例或服务细则，再前往会员加入留下手机与业务信息。",
        primaryLabel: "服务案例",
        primaryHref: "/cases",
        secondaryLabel: "业务细则",
        secondaryHref: "/services",
        memberLabel: "会员加入",
        memberHref: "/contact",
      },
    },
  ],
};

const sb = createClient(url, key);

const rows = [
  { slug: "home", locale: "zh", content: homeZh },
];

for (const row of rows) {
  const { error } = await sb.from("page_content").upsert({
    ...row,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error(row.slug, row.locale, error.message);
    process.exit(1);
  }
  console.log("Seeded", row.slug, row.locale, "blocks:", row.content.content.length);
}

console.log("Done. Use admin → 页面 → 编辑 for en/th or run again with more rows.");
