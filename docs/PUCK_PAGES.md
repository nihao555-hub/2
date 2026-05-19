# Puck 页面编辑（可视化后台）

运营可在后台拖拽区块、修改文案与图片，保存后写入 Supabase `page_content` 表，前台按语言渲染。

## 访问

1. 登录 `http://localhost:5173/admin/login`（或当前 dev 端口）
2. 顶部导航 **页面** → 选择页面与语言 → **编辑**
3. 首次可点 **载入默认区块**，再点 Puck 右上角 **Publish** 发布

## 前台逻辑

- `page_content` 中该 `slug` + `locale` 的 `content` 数组**非空** → 使用 Puck `<Render />`
- 否则 → 回退到原版静态页（`HomeStatic` / `ServicesStatic`）

## 可用区块

| 区块 | 适用页面 |
|------|----------|
| 首页 Hero | home |
| 文案区块 | home / 通用 |
| 首页底部 CTA | home |
| 服务页 Hero | services |
| 服务三阶段 | services |

后续可在 `src/puck/config.tsx` 增加新区块（需与开发约定组件）。

## 数据库

见 `supabase/schema.sql` 中 `page_content` 表。迁移已通过 Supabase MCP 应用时可忽略本地 SQL。

## 扩展新区块

1. 在 `src/puck/config.tsx` 的 `components` 中注册字段与 `render`
2. 在 `categories` 中归类
3. 可选：更新 `src/puck/defaults.ts` 默认数据
