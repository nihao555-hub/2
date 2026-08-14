# Supabase 后台（MVP）配置说明

免费套餐即可：线索存储、客服留言、联系方式配置、管理后台。

## 1. 创建项目

1. 打开 [https://supabase.com](https://supabase.com) 注册并 **New project**（选离用户近的区域）。
2. 记下 **Project URL** 与 **anon public** key（Settings → API）。

## 2. 执行数据库脚本

Dashboard → **SQL Editor** → 粘贴并运行仓库内：

`supabase/schema.sql`（或仅企业入库：`supabase/migrations/enterprise_entries.sql`）

## 3. 创建管理员账号

**方式 A（控制台）**  
Authentication → **Users** → **Add user** → 填写邮箱与密码（开发期勾选已确认 / Auto confirm）。

**方式 B（本仓库脚本）**

```bash
node scripts/create-admin-user.mjs your@email.com YourPassword
```

若登录提示邮箱未确认，在 SQL Editor 执行：

```sql
update auth.users set email_confirmed_at = now() where email = 'your@email.com';
```

**不要**对公众开放注册：Authentication → Providers → Email → 关闭 “Enable sign up”（仅手动添加管理员）。

## 4. 本地环境变量

复制到 `.env.local`：

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

（保留原有 `VITE_WHATSAPP_*` 等可作为未配置数据库时的兜底。）

## 5. 启动与访问

```bash
npm run dev
```

- 官网：照常使用；提交表单 / 客服留言 / **企业入库** 会写入数据库。
- 管理后台：**http://localhost:5173/admin/login**

## 6. Vercel 部署

在 Vercel 项目 **Environment Variables** 中配置同上两个 `VITE_SUPABASE_*`，重新 Deploy。

## 7. 企业库 / 案例库（已上线表结构）

在 SQL Editor 运行 `supabase/schema.sql` 末尾 **enterprise_catalog**、**case_studies** 段（若 MCP/迁移已执行可跳过）。

将语言包中的演示数据写入数据库（需已存在管理员 `admin@olink.co`）：

```bash
npm run db:seed
```

或分步：

```bash
npx tsx scripts/generate-seed-sql.ts   # 生成 supabase/seed.generated.sql
node scripts/seed-via-auth.mjs         # 用管理员会话写入（默认密码见 create-admin-user.mjs）
```

后台 **企业库** / **案例库** 可增删改；勾选 **已发布** 后，前台 `/enterprises`、`/cases` 按 `locale` 展示。

LINE 多租户登录授权与消息收发：在 SQL Editor 再执行 `supabase/migrations/line_oauth.sql`，配置见 `docs/LINE_OAUTH_SETUP.md`。后台路径 `/admin/line`。

## 8. 后续版本（规划）

| 阶段 | 内容 |
|------|------|
| V1 | 企业库、服务案例迁入 CMS（Strapi/Directus 或 Supabase 表 + 管理页） |
| V2 | 首页/服务页文案可配置、多语言字段 |
