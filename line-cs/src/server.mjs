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

function parseCookies(header = "") {
  const out = {};
  for (const part of String(header).split(";")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function getAdminPassword(req) {
  const header = req.headers["x-admin-password"];
  const query = req.query?.p || req.query?.password || req.body?.password;
  const cookie = parseCookies(req.headers.cookie).cs;
  return String(header || query || cookie || "").trim();
}

function isAdmin(req) {
  return getAdminPassword(req) === adminPassword;
}

function setAuthCookie(res) {
  res.cookie("cs", adminPassword, {
    path: "/",
    httpOnly: false,
    sameSite: "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

function authSuffix(req) {
  const q = req.query?.p || req.query?.password || req.body?.password;
  return q ? `?p=${encodeURIComponent(String(q))}` : "";
}

function hiddenPass(req) {
  const p = getAdminPassword(req);
  return p ? `<input type="hidden" name="password" value="${escapeHtml(p)}" />` : "";
}

function publicOrigin(req) {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "")
    .split(",")[0]
    .trim();
  if (!host) return `http://127.0.0.1:${port}`;
  if (host.startsWith("127.0.0.1") || host.startsWith("localhost")) {
    return `http://${host}`;
  }
  return `https://${host}`;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmtTime(ts) {
  return new Date(ts).toLocaleString("zh-CN", { hour12: false });
}

app.post("/webhook", (req, res, next) => {
  if (!req.get("x-line-signature")) {
    res.redirect(302, "/inbox");
    return;
  }
  next();
}, lineMiddleware({ channelSecret }), async (req, res) => {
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

app.get("/webhook", (req, res) => {
  res.redirect(302, "/inbox");
});

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(join(root, "public"), { index: false }));

function requireAdmin(req, res, next) {
  if (!isAdmin(req)) {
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
  const origin = publicOrigin(req);
  res.json({
    ok: true,
    channelId: process.env.LINE_CHANNEL_ID || "",
    webhookUrl: `${origin}/webhook`,
    deskUrl: `${origin}/inbox`,
    bot,
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, channelId: process.env.LINE_CHANNEL_ID || "" });
});

app.get("/guide", (_req, res) => {
  res.type("html").send(readFileSync(join(root, "public", "guide.html"), "utf8"));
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
  try {
    await pushReply(req.params.userId, text);
    res.json({ ok: true });
  } catch (err) {
    const detail = err instanceof HTTPFetchError ? err.body : String(err);
    res.status(502).json({ error: "push_failed", detail });
  }
});

async function pushReply(userId, text) {
  await client.pushMessage({
    to: userId,
    messages: [{ type: "text", text }],
  });
  addMessage({ userId, direction: "outbound", text });
}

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

function layout({ title, origin, body, authed }) {
  const webhook = `${origin}/webhook`;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root { --navy:#12233f; --line:#06c755; --bg:#f3f4f6; --border:#e5e7eb; --muted:#64748b; }
    * { box-sizing: border-box; }
    body { margin:0; font-family:"PingFang SC","Noto Sans SC",ui-sans-serif,system-ui,sans-serif; background:var(--bg); color:var(--navy); }
    header { background:var(--navy); color:#fff; padding:14px 16px; display:flex; justify-content:space-between; gap:12px; align-items:flex-start; }
    header b { display:block; font-size:16px; }
    header small { color:#cbd5e1; word-break:break-all; }
    header .nav { color:#fff; text-decoration:none; border:1px solid rgb(255 255 255 / 25%); border-radius:10px; padding:6px 10px; font-size:13px; white-space:nowrap; }
    .wrap { max-width: 880px; margin: 0 auto; padding: 16px; }
    .card { background:#fff; border:1px solid var(--border); border-radius:16px; padding:16px; margin-bottom:12px; }
    .item { display:block; text-decoration:none; color:inherit; padding:12px 0; border-bottom:1px solid var(--border); }
    .item:last-child { border-bottom:0; }
    .muted { color:var(--muted); font-size:13px; }
    .row { display:flex; margin:8px 0; }
    .row.out { justify-content:flex-end; }
    .bubble { max-width:80%; padding:8px 12px; border-radius:14px; background:#fff; border:1px solid var(--border); white-space:pre-wrap; }
    .out .bubble { background:#dcfce7; }
    form { display:flex; gap:8px; margin-top:12px; }
    input, textarea, button { font:inherit; border-radius:12px; border:1px solid var(--border); padding:10px 12px; }
    input, textarea { width:100%; }
    button { background:var(--navy); color:#fff; border:0; font-weight:700; white-space:nowrap; }
    .line { background:var(--line); }
    .err { color:#b91c1c; }
    a.btn { display:inline-block; background:var(--line); color:#fff; text-decoration:none; padding:10px 16px; border-radius:12px; font-weight:700; }
    .add { text-align:center; }
    .add img { width: 220px; height: 220px; background:#fff; border:1px solid var(--border); border-radius:12px; }
    .add .id { font-size:22px; font-weight:800; margin:8px 0; }
  </style>
</head>
<body>
  <header>
    <div>
      <b>LINE 客服台</b>
      <small>Webhook（填到 LINE Console）：${escapeHtml(webhook)}</small>
    </div>
    <a class="nav" href="/guide">接入教程</a>
  </header>
  <div class="wrap">${body}</div>
</body>
</html>`;
}

function gatePage(req, res, error = "") {
  const origin = publicOrigin(req);
  res.type("html").send(
    layout({
      title: "进入 LINE 客服台",
      origin,
      authed: false,
      body: `
        <div class="card">
          <p>打开这个页面就是客服台。输入管理密码后进入。</p>
          ${error ? `<p class="err">${escapeHtml(error)}</p>` : ""}
          <form method="post" action="/login">
            <input type="password" name="password" value="${escapeHtml(adminPassword === "change-me" ? "" : adminPassword)}" placeholder="管理密码" />
            <button class="line" type="submit">进入</button>
          </form>
          <p class="muted">不要打开 /webhook，那是给 LINE 服务器用的。<a href="/guide">查看接入自己官方账号的教程</a></p>
        </div>`,
    }),
  );
}

app.post("/login", (req, res) => {
  if (!isAdmin(req)) {
    gatePage(req, res, "密码不对");
    return;
  }
  setAuthCookie(res);
  res.redirect(303, `/inbox${authSuffix(req)}`);
});

app.get(["/", "/inbox"], (req, res) => {
  if (!isAdmin(req)) {
    gatePage(req, res, req.query.p || req.query.password ? "密码不对" : "");
    return;
  }
  setAuthCookie(res);
  const origin = publicOrigin(req);
  const q = authSuffix(req);
  const list = listConversations();
  const items = list.length
    ? list
        .map(
          (c) => `<a class="item" href="/inbox/${encodeURIComponent(c.userId)}${q}">
            <strong>${escapeHtml(c.displayName)}</strong>
            <div class="muted">${escapeHtml(c.lastText)} · ${escapeHtml(fmtTime(c.updatedAt))}</div>
          </a>`,
        )
        .join("")
    : `<p class="muted">还没有会话。先加官方账号，再用 LINE 发一句，然后刷新本页。</p>`;
  const addFriend = `
        <div class="card add">
          <h2 style="margin:0 0 8px">用手机加官方账号</h2>
          <p class="muted">LINE 不能让官方号主动加别人，只能你扫码或搜 ID。</p>
          <img src="/add-friend-qr.png" alt="加好友二维码" />
          <div class="id">@480ljyun</div>
          <p><a class="btn" href="https://line.me/R/ti/p/%40480ljyun">手机打开 LINE 加好友</a></p>
          <p class="muted">LINE 里也可搜 ID：<b>@480ljyun</b>。加上后发一句「你好」，再刷新本页。</p>
        </div>`;
  res.type("html").send(
    layout({
      title: "LINE 客服台",
      origin,
      authed: true,
      body: `${addFriend}<div class="card"><h2 style="margin:0 0 8px">会话</h2>${items}</div>
        <p class="muted"><a href="/app${q}">打开带自动刷新的工作台</a> · <a href="/guide">接入自己的官方账号</a></p>`,
    }),
  );
});

app.get("/inbox/:userId", (req, res) => {
  if (!isAdmin(req)) {
    gatePage(req, res);
    return;
  }
  const conv = getConversation(req.params.userId);
  if (!conv) {
    res.status(404).type("html").send("找不到这个会话");
    return;
  }
  const origin = publicOrigin(req);
  const q = authSuffix(req);
  const msgs = conv.messages
    .map(
      (m) => `<div class="row ${m.direction === "outbound" ? "out" : "in"}"><div class="bubble">${escapeHtml(m.text)}<div class="muted">${escapeHtml(fmtTime(m.at))}</div></div></div>`,
    )
    .join("");
  res.type("html").send(
    layout({
      title: conv.displayName,
      origin,
      authed: true,
      body: `
        <p><a href="/inbox${q}">← 返回会话列表</a></p>
        <div class="card">
          <h2 style="margin:0 0 8px">${escapeHtml(conv.displayName)}</h2>
          ${msgs || `<p class="muted">还没有消息</p>`}
          <form method="post" action="/inbox/${encodeURIComponent(conv.userId)}/reply">
            ${hiddenPass(req)}
            <textarea name="text" rows="2" placeholder="回复客户…" required></textarea>
            <button class="line" type="submit">发送</button>
          </form>
        </div>`,
    }),
  );
});

app.post("/inbox/:userId/reply", async (req, res) => {
  if (!isAdmin(req)) {
    res.redirect(302, "/inbox");
    return;
  }
  const text = String(req.body?.text || "").trim();
  if (text) {
    try {
      await pushReply(req.params.userId, text);
    } catch (err) {
      const detail = err instanceof HTTPFetchError ? err.body : String(err);
      res.status(502).type("html").send(`发送失败：${escapeHtml(detail)}`);
      return;
    }
  }
  res.redirect(303, `/inbox/${encodeURIComponent(req.params.userId)}${authSuffix(req)}`);
});

app.get("/app", (_req, res) => {
  res.type("html").send(readFileSync(join(root, "public", "index.html"), "utf8"));
});

app.use((err, req, res, next) => {
  if (err?.name === "SignatureValidationFailed" || /signature/i.test(String(err?.message || ""))) {
    if (req.path === "/webhook") {
      res.redirect(302, "/inbox");
      return;
    }
  }
  console.error(err);
  res.status(500).type("html").send("服务器出错，请打开 /inbox");
});

app.listen(port, "0.0.0.0", () => {
  console.log(`客服台 http://127.0.0.1:${port}/inbox`);
  console.log(`Webhook POST /webhook`);
});
