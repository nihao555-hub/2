import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import dotenv from "dotenv";
import { messagingApi, middleware as lineMiddleware, HTTPFetchError } from "@line/bot-sdk";
import { addMessage, getConversation, listConversations } from "./store.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: join(root, ".env") });

const channelSecret = process.env.LINE_CHANNEL_SECRET?.trim() || "";
const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN?.trim() || "";
const adminPassword = process.env.ADMIN_PASSWORD?.trim() || "change-me";
const port = Number(process.env.PORT || 8787);

if (!channelSecret || !channelAccessToken) {
  console.error("缺少 LINE_CHANNEL_SECRET 或 LINE_CHANNEL_ACCESS_TOKEN，请写在 line-cs/.env");
  process.exit(1);
}

const client = new messagingApi.MessagingApiClient({ channelAccessToken });
const app = express();

app.post("/webhook", lineMiddleware({ channelSecret }), async (req, res) => {
  res.status(200).end();
  const events = req.body?.events || [];
  console.log("webhook events", events.length, events.map((e) => e.type).join(","));
  for (const event of events) {
    try {
      await handleEvent(event);
    } catch (err) {
      console.error("handleEvent", err instanceof HTTPFetchError ? err.body : err);
    }
  }
});

app.get("/webhook", (_req, res) => {
  res.json({ ok: true, hint: "LINE 请用 POST 打这个地址" });
});

app.use(express.json());
app.use(express.static(join(root, "public")));

function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-password"];
  if (token !== adminPassword) {
    res.status(401).json({ error: "unauthorized" });
    return;
  }
  next();
}

app.get("/api/meta", async (req, res) => {
  let bot = null;
  try {
    const info = await client.getBotInfo();
    bot = {
      displayName: info.displayName,
      basicId: info.basicId,
      pictureUrl: info.pictureUrl || "",
    };
  } catch {
    bot = null;
  }
  const proto = req.headers["x-forwarded-proto"] || req.protocol;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const origin = `${proto}://${host}`;
  res.json({
    ok: true,
    channelId: process.env.LINE_CHANNEL_ID || "",
    webhookUrl: `${origin}/webhook`,
    deskUrl: origin,
    bot,
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, channelId: process.env.LINE_CHANNEL_ID || "" });
});

app.get("/api/conversations", requireAdmin, (_req, res) => {
  res.json(listConversations().map(({ messages, ...rest }) => rest));
});

app.get("/api/conversations/:userId", requireAdmin, (req, res) => {
  const conv = getConversation(req.params.userId);
  if (!conv) {
    res.status(404).json({ error: "not_found" });
    return;
  }
  res.json(conv);
});

app.post("/api/conversations/:userId/reply", requireAdmin, async (req, res) => {
  const text = String(req.body?.text || "").trim();
  if (!text) {
    res.status(400).json({ error: "empty" });
    return;
  }
  const userId = req.params.userId;
  try {
    await client.pushMessage({
      to: userId,
      messages: [{ type: "text", text }],
    });
    addMessage({ userId, direction: "outbound", text });
    res.json({ ok: true });
  } catch (err) {
    const detail = err instanceof HTTPFetchError ? err.body : String(err);
    res.status(502).json({ error: "push_failed", detail });
  }
});

async function handleEvent(event) {
  const userId = event.source?.userId;
  if (!userId) return;

  let profile = {};
  try {
    const p = await client.getProfile(userId);
    profile = { displayName: p.displayName, pictureUrl: p.pictureUrl };
  } catch {
    profile = {};
  }

  if (event.type === "follow") {
    addMessage({ userId, direction: "inbound", text: "已加好友", eventType: "follow", profile });
    return;
  }
  if (event.type === "unfollow") {
    addMessage({ userId, direction: "inbound", text: "已封锁", eventType: "unfollow", profile });
    return;
  }
  if (event.type === "message" && event.message?.type === "text") {
    addMessage({ userId, direction: "inbound", text: event.message.text, profile });
    return;
  }
  if (event.type === "message") {
    addMessage({
      userId,
      direction: "inbound",
      text: `[${event.message?.type || "message"}]`,
      eventType: event.message?.type,
      profile,
    });
  }
}

app.get("/", (_req, res) => {
  res.type("html").send(readFileSync(join(root, "public", "index.html"), "utf8"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`客服台 http://127.0.0.1:${port}`);
  console.log(`Webhook POST /webhook`);
});
