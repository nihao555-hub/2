# 商家接入自己的 LINE 官方账号

**不是每个客户都要做这些。** 加好友的终端用户什么密钥都不用。商家如果用平台统一官方号，也不用复制密钥、不用改 `.env`。

只有商家想让客户加**自己的 LINE 官方号**时，才从 LINE Developers Console 复制 3 个密钥，**粘贴到客服台后台表单**（不是改服务器上的 env 文件）。

`.env` 只给我们自己部署这一套系统时用。

LINE **没有**「扫码把别人的官方号授权给 SaaS」这种官方能力。密钥只能从你自己的 [LINE Developers Console](https://developers.line.biz/console/) 复制。

> 下面截图是标注示意，界面可能是英文或繁中，字段名字以控制台实际为准。图里的数字、token 都是假的，不要照抄。

---

## 要交给客服台的密钥

| 填到我们系统的字段 | LINE 控制台里的名字 | 用来做什么 | 能不能公开 |
| --- | --- | --- | --- |
| `LINE_CHANNEL_ID` | **Channel ID** | 识别是哪一个官方号 | 相对不敏感，仍不要随便发 |
| `LINE_CHANNEL_SECRET` | **Channel secret** | 校验 Webhook 真的是 LINE 发来的 | **机密** |
| `LINE_CHANNEL_ACCESS_TOKEN` | **Channel access token**（长期） | 代你给客户回复消息 | **机密**，泄露等于被盗号群发 |
| `LINE_OA_BASIC_ID`（可选） | **Bot basic ID**，例如 `@yourshop` | 客服台展示加好友 ID / 二维码 | 本来就是给客户搜的 |

**现在不需要：** LINE Login 的 Channel ID / Secret、LIFF ID、个人 LINE 账号密码。那些是网站扫码登录用的，不是客服收消息用的。

**你要在 LINE 控制台自己填的（不是密钥）：** Webhook URL。平台会给你一条 `https://客服台域名/webhook`，必须是 HTTPS。

---

## 第 1 步：开通官方账号并启用 Messaging API

1. 用企业邮箱或 LINE 账号注册 [LINE Official Account Manager](https://manager.line.biz/)。
2. 创建一个官方账号（显示名、头像、简介按你的店铺来）。
3. 打开 **Settings（设定）→ Messaging API**，点 **Enable Messaging API**。
4. 按提示选一个 Provider（提供商）。选完不能改，一个店铺用一个 Provider 即可。

启用后，LINE 会**自动创建一个 Messaging API 频道**。以后不能在 Developers Console 里单独「新建 Messaging API 频道」，必须走这一步。

![启用 Messaging API](images/line-key-01-oa-enable-messaging.jpg)

然后打开 [LINE Developers Console](https://developers.line.biz/console/)，用同一账号登录，点进刚才的 Provider，应能看到这个 Messaging API 频道。

---

## 第 2 步：复制 Channel ID

路径：**频道 → Channel settings（频道设定）→ Basic settings（基本设定）**

复制 **Channel ID**。这是一串**数字**，例如 `1234567890`。

![复制 Channel ID](images/line-key-02-channel-id.jpg)

填到客服台：`LINE_CHANNEL_ID`

---

## 第 3 步：复制 Channel secret

还在 **Basic settings** 同一页，找到 **Channel secret**。

1. 点 **Show** 显示完整内容（一串 32 位左右的十六进制）。
2. 点 **Copy** 复制。
3. **不要发到微信、邮件群、GitHub、截图聊天。** 泄露后别人可以伪造 Webhook。

![复制 Channel secret](images/line-key-03-channel-secret.jpg)

填到客服台：`LINE_CHANNEL_SECRET`

---

## 第 4 步：签发并复制 Channel access token

路径：**频道 → Messaging API 页签**

找到 **Channel access token** → **Long-lived channel access token（长期 token）**。

1. 若还没有，点 **Issue** 签发。
2. 点 **Copy** 整段复制。这是很长一串字符。
3. 不要点 **Reissue**，除非旧 token 已经泄露。重新签发后，旧 token 立刻失效，客服台会发不出消息。

![签发 Channel access token](images/line-key-04-access-token.jpg)

填到客服台：`LINE_CHANNEL_ACCESS_TOKEN`

> 同一页还能看到 **Bot basic ID**（`@` 开头）。可选填到 `LINE_OA_BASIC_ID`，方便客户搜好友。

---

## 第 5 步：填写 Webhook（必须 HTTPS）

还在 **Messaging API** 页签，找到 **Webhook settings**：

1. **Webhook URL** 填平台给你的地址，例如：  
   `https://你的客服台域名/webhook`  
   （以后多商家时，会是 `https://客服台域名/webhook/店铺ID` 这种专属地址。）
2. 点 **Update** 保存。
3. 打开 **Use webhook**。
4. 点 **Verify**，应显示 **Success**。

![填写 Webhook](images/line-key-05-webhook.jpg)

注意：

- 必须是 `https://`，自签证书不行。
- 不要用浏览器去「打开」这条 URL 当客服台；那是给 LINE 服务器 POST 用的。
- Verify 失败时，先确认客服台已启动、公网隧道还活着、地址末尾是 `/webhook`。

---

## 第 6 步：回应模式改成 Bot，关掉自动回复

路径：[LINE Official Account Manager](https://manager.line.biz/) → **Settings → Response settings（回应设定）**

请改成：

| 项目 | 应设为 |
| --- | --- |
| Response mode（回应模式） | **Bot** |
| Webhooks | **Enabled（打开）** |
| Auto-response（自动回应） | **Disabled（关闭）** |
| Greeting message（加入好友欢迎语） | 建议先 **Disabled**，避免和客服台抢回复 |

如果停在 **Chat** 模式，客户发的消息会进 LINE 后台聊天室，**不一定进我们客服台**。

![回应模式改成 Bot](images/line-key-06-response-bot.jpg)

Developers Console 的 Messaging API 页里，**Greeting messages / Auto-reply messages** 点 Edit 也会跳到这一页。

---

## 第 7 步：填进客服台并自测

把 3 个密钥写入客服台配置（现在是 `line-cs/.env`，以后会是商家后台表单）：

```bash
LINE_CHANNEL_ID=1234567890
LINE_CHANNEL_SECRET=你的_channel_secret
LINE_CHANNEL_ACCESS_TOKEN=你的_长期_token
LINE_OA_BASIC_ID=@yourshop
```

然后：

1. 重启客服台。
2. 用手机 LINE 搜 Basic ID，或扫 Developers Console Messaging API 页上的二维码，加上**你自己的**官方号。
3. 发一句「你好」。
4. 刷新客服台，左侧应出现会话，在里面回复，手机 LINE 应能收到。

---

## 安全注意

- Channel secret、Access token **只放在服务器配置里**，不要提交 Git，不要发到聊天。
- 怀疑泄露：在 Developers Console **Reissue** token，并重新生成 / 轮换 Channel secret，然后立刻更新客服台配置。
- 长期 token 泄露 = 别人能用你的官方号群发。不要截图带完整 token。

---

## 常见问题

**能不能扫一个码，把我的个人 LINE 接到客服台？**  
不能。客服收发必须走**官方账号 + Messaging API**。个人号云设备、扫电脑登录码属于非官方协议，我们不做。

**客户会不会加错号？**  
会。客户加的是你填密钥的那个官方号。请把 `@BasicID` 和二维码发给客户，不要把平台测试号和商家号混用。

**LINE Login 的密钥要不要一起给？**  
现在不用。那是网站「用 LINE 登录」用的。只有以后要做「登录时弹加好友」才需要另开 LINE Login 频道，并和这个官方号绑在同一个 Provider 下。

**Webhook Verify 成功，但客服台还是没有消息？**  
检查第 6 步是不是还停在 Chat 模式；以及客户加的是不是这个官方号。
