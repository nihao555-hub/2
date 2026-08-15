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

打开 http://127.0.0.1:8787 ，点「进入」即可（密码默认是 `.env` 里的 `ADMIN_PASSWORD`）。也可以用 `http://127.0.0.1:8787/?p=密码` 直接进工作台。不要把浏览器停在 `/webhook`，那是给 LINE 服务器 POST 用的；用浏览器打开它会跳回客服台。

商家以后要接入**自己的** LINE 官方账号时，打开客服台的 `/guide` 查看图文步骤，或阅读 [docs/merchant-own-line-account.md](docs/merchant-own-line-account.md)。

## Webhook

LINE Developers Console → Messaging API → Webhook URL：

```text
https://你的公网域名/webhook
```

本地调试需要 HTTPS 隧道指到 `http://127.0.0.1:8787`。打开 Use webhook，点 Verify。客服台前端在同一域名的 `/`。

密钥只放在 `.env`，不要提交到 Git，也不要发到聊天里。
