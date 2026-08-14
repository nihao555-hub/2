# 傻瓜流程：用户只扫码

分两拨人，不要混在一起。

## 用户（永远只要一步）

打开网站 → 扫二维码或点「打开 LINE」→ 加好友 → 直接聊天。

不填 Channel Secret、不登录开发者后台、不授权一堆权限。

入口已经接好：

- 公开页 `/line/connect`
- 右下角客服浮窗里的 LINE 码
- 所有 LINE 图标（加好友链接）

## 你们自己（只做一次）

1. 注册 [LINE 官方账号](https://manager.line.biz/)，打开 **Messaging API**。
2. 把官方账号 ID（如 `@olink`）填进后台 **联系方式 → LINE ID** 并保存。前台立刻出码。
3. （要自动收进系统、主动回复）把 Webhook 填成  
   `https://你们的域名/api/line/webhook?tenant=platform`  
   打开 Use webhook。Channel Secret / Token 放服务器环境变量或后台 LINE 页。

没有第 3 步：用户扫完也能加到你们官方账号，只是消息还在 LINE App 里，不会进网站后台。

开发者控制台、OAuth、LIFF 都是进阶项，用户看不见。


## 官方二维码从哪里来

- **Developers Console** → Messaging API 通道 → 页面上的 QR（扫了就是加这个机器人好友）
- **Official Account Manager** → 首页 → 增加好友工具 → 建立「加入好友」QR
- **OA Manager** → 设定 → Growth → Widgets → LINE Widget：这就是很多网站右下角「扫码开聊」插件

本站 `/line/connect` 会用官方加好友链接 `https://line.me/R/ti/p/%40{ID}` 自己画二维码；后台「联系方式」或「LINE」里填好 LINE ID（如 `@olink`）即可。

---

## 你在 LINE 开发者平台要创建的东西

官方能力拆成两段，合在一起才是「登录授权 + 信息收发」：

| 能力 | 用哪个产品 | 用户点授权时实际同意的事 |
|------|------------|--------------------------|
| 嵌入式 / 网页登录 | **LINE Login**（OAuth 2.1 + OpenID） | 昵称、用户 ID，可选邮箱 |
| 向该用户收发消息 | **Messaging API**（官方账号机器人） | 登录页用 `bot_prompt` 邀请加官方账号为好友；加好友后才能收发 |
| 在 LINE App 内嵌网页 | **LIFF**（挂在 LINE Login 通道下） | 与 LINE Login 同一套身份 |

**做不到的事：** 读取用户和其他人的私聊、以用户身份给其好友发消息、一条 OAuth 覆盖任意官方账号。每个要独立收发的品牌 / 租户，需要自己的官方账号（Messaging API 通道）。

本仓库已接入官方 SDK：

- `@line/bot-sdk`（Messaging API，服务端）
- `@line/liff`（LINE 内嵌入式登录，前端）

---

## 你在 LINE 开发者平台要创建的东西

控制台：<https://developers.line.biz/console/>  
官方账号后台：<https://manager.line.biz/>

### 1. 注册 Business ID / 开发者

1. 用 LINE 账号或邮箱注册 [LINE Business ID](https://account.line.biz/)。
2. 首次进 Developers Console 会要求填写开发者姓名与邮箱。

### 2. 建一个 Provider（强烈建议全公司共用一个）

Provider = 你们这家公司在 LINE 上的「开发者主体」。

- **同一用户在同一个 Provider 下的所有通道里，userId 相同。**
- Login 通道和 Messaging 通道必须挂在**同一个 Provider**，才能把官方账号绑到登录页（加好友选项），userId 才能对上。
- 通道一旦建在某个 Provider 下，**不能搬家**。不要把无关品牌塞进同一个 Provider；每个外部租户若自带官方账号，见下文「多租户」。

泰国业务：创建 LINE Login 通道时 **Region to provide the service** 选 **Thailand**（一个通道只能选一个地区，要做多地区就建多个 Login 通道）。

### 3. 创建官方账号并打开 Messaging API（收发消息）

2024-09-04 起，**不能再在 Developers Console 直接创建 Messaging API 通道**。必须：

1. 打开 [LINE Official Account Manager](https://manager.line.biz/) → 创建官方账号（或用已有 OA）。
2. 在 OA 设置里 **启用 Messaging API**。这会自动生成 Messaging API 通道。
3. 选择刚才的 Provider（必须对该 Provider 有 Admin 权限）。
4. 回到 [Developers Console](https://developers.line.biz/console/) → 该 Provider → 应能看到 Messaging API 通道。

在 Messaging API 通道记下：

- **Channel ID**
- **Channel secret**（Basic settings）
- **Channel access token**（Messaging API 页可签发；也可只存 secret，由服务端现发短时 token）
- **Bot basic ID**（如 `@olink`）

Webhook（每个通道只能填一个 HTTPS 地址）：

```text
https://<你的域名>/api/line/webhook?tenant=<租户slug>
```

平台自己用 `tenant=platform`。点 **Verify**，再打开 **Use webhook**。

建议关闭 OA 后台的「聊天」人工回复，或接受与机器人共用（否则可能抢回复权）。

### 4. 创建 LINE Login 通道（OAuth 登录）

在同一 Provider 下：Channels → **Create a new channel** → **LINE Login**。

| 字段 | 建议 |
|------|------|
| Channel type | LINE Login |
| Region | Thailand（或你服务的地区） |
| App types | **Web app** |
| Channel name | 不要包含 `LINE` 字样 |
| Privacy policy URL | 正式上线建议填写 |

然后在 **LINE Login** 标签填 Callback URL（必须与代码完全一致，含 https）：

```text
https://<你的域名>/api/line/oauth/callback
```

可填多条（每行一条），例如预发 + 生产。

在 **Basic settings** 记下：

- **Channel ID**（OAuth `client_id`）
- **Channel secret**

可选：OpenID Connect → **Email address permission** 申请邮箱。未批准前不要把 `LINE_LOGIN_SCOPES` 设成带 `email`，否则会 `INVALID_SCOPE`。默认 scope 为 `profile openid`。

### 5. 把官方账号绑到 Login 通道（加好友 = 开通收发）

仍在 LINE Login 通道 → Basic settings → **Linked LINE Official Account** → 选择第 3 步的 OA。

条件：

- Messaging 通道与 Login 通道同一 Provider
- 你同时是 Login 通道 Admin 和 OA Admin

授权 URL 已带 `bot_prompt=aggressive`：用户同意登录后会再出现「加官方账号为好友」。**不加好友就无法 Push / 收 webhook 私聊。**

### 6. （嵌入式登录）在 Login 通道加 LIFF

LINE Login 通道 → **LIFF** 标签 → Add：

| 字段 | 值 |
|------|-----|
| Size | Full 或 Tall |
| Endpoint URL | `https://<你的域名>/line/liff` |
| Scope | `profile` `openid` |

把 **LIFF ID** 填到租户的 `liff_id` 或环境变量 `LINE_LIFF_ID` / `VITE_LINE_LIFF_ID`。

用户在 LINE 内打开 `https://liff.line.me/<LIFF_ID>` 即为嵌入式登录。外部浏览器会走 `liff.login()`。

**不能把 LINE 登录页塞进 iframe**（`access.line.me` 禁止嵌入）。网页端是跳转授权，不是微信那种内嵌 iframe。

### 7. 发布通道

新建通道默认 **Developing**：只有 Admin / Tester 能登录。要给真实用户用，在通道顶部把状态改为 **Published**（不可改回）。测试期把你的 LINE 账号加成 Tester。

---

## 多租户怎么做

LINE **没有**「一键把别人的官方账号授权给 SaaS」的 App Store 安装流。多租户有两种落地方式：

### 方式 A：你们一个官方账号（适合 O-Link 自己服务客户）

只建一套 Login + Messaging。所有用户 OAuth 到你们的 OA。用数据库里的 `line_user_id` 区分人。后台 `/admin/line` 的 `platform` 租户即此模式。

### 方式 B：每个客户自己的官方账号（真正的多通道）

每个租户在自己的 LINE 后台完成上面 2–6 步，然后把凭证交给你们（后台 **LINE** 页新增租户）：

- LINE Login Channel ID / Secret
- Messaging Channel ID / Secret（或长期 Channel access token）
- 可选 LIFF ID、`@basicId`

把该租户 Messaging 的 Webhook 指到：

```text
https://<你的域名>/api/line/webhook?tenant=<他们的slug>
```

Login Callback 仍是同一条 `/api/line/oauth/callback`（用 `state` 区分租户）。该 Login 通道也要登记这条 Callback URL。

用户入口：`/line/connect?tenant=<slug>`

---

## 本仓库环境变量（Vercel / 托管平台）

服务端密钥**不要**加 `VITE_` 前缀。

```env
LINE_LOGIN_CHANNEL_ID=
LINE_LOGIN_CHANNEL_SECRET=
LINE_MESSAGING_CHANNEL_ID=
LINE_MESSAGING_CHANNEL_SECRET=
LINE_CHANNEL_ACCESS_TOKEN=
LINE_LIFF_ID=
VITE_LINE_LIFF_ID=
LINE_OA_BASIC_ID=@olink
LINE_OAUTH_CALLBACK_URL=https://your-domain.com/api/line/oauth/callback
LINE_LOGIN_SCOPES=profile openid
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

本地预览前端：`npm run dev`。OAuth / Webhook 需要可公网 HTTPS，请用 `npx vercel dev` 或部署后再测。

数据库：在 Supabase SQL Editor 执行 `supabase/migrations/line_oauth.sql`。

---

## 接口一览

| 路径 | 作用 |
|------|------|
| `GET /api/line/oauth/start?tenant=` | 开始 OAuth（PKCE + `bot_prompt=aggressive`） |
| `GET /api/line/oauth/callback` | 换 token、拉资料、查好友关系、入库 |
| `POST /api/line/webhook?tenant=` | 收消息；校验 `x-line-signature` |
| `POST /api/line/push` | 管理员推送（Supabase JWT 或 `LINE_ADMIN_TOKEN`） |
| `GET/POST /api/line/session` | 租户公开配置 / LIFF 会话入库 |
| `/line/connect` | 用户授权页 |
| `/line/liff` | LINE 内嵌页 |
| `/admin/line` | 租户凭证与已授权用户 |

参考文档：

- [LINE Login 入门](https://developers.line.biz/en/docs/line-login/getting-started/)
- [网页集成 LINE Login](https://developers.line.biz/en/docs/line-login/integrate-line-login/)
- [登录时加官方账号为好友](https://developers.line.biz/en/docs/line-login/link-a-bot/)
- [Messaging API 入门](https://developers.line.biz/en/docs/messaging-api/getting-started/)
- [LIFF](https://developers.line.biz/en/docs/liff/overview/)
- Node SDK：<https://github.com/line/line-bot-sdk-nodejs>
