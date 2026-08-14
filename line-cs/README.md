# LINE 客服台（独立应用）

和网站仓库里的页面无关。一个官方账号收全部消息，客服按会话分别回复。

## 本地运行

```bash
cd line-cs
cp .env.example .env
# 编辑 .env：填 Channel Secret / Access Token / Channel ID
npm install
npm run dev
```

打开 http://127.0.0.1:8787 ，管理密码默认是 `.env` 里的 `ADMIN_PASSWORD`。

## Webhook

LINE Developers Console → Messaging API → Webhook URL：

```text
https://你的公网域名/webhook
```

本地调试需要 HTTPS 隧道（如 ngrok）指到 `http://127.0.0.1:8787/webhook`。打开 Use webhook，点 Verify。

密钥只放在 `.env`，不要提交到 Git，也不要发到聊天里。
