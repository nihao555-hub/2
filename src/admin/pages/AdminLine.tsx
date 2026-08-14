import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { getSupabase } from "../../lib/supabase";
import { buildLineAddFriendUrl } from "../../lib/line/addFriend";

type Tenant = {
  id: string;
  slug: string;
  name: string;
  status: string;
  login_channel_id: string;
  login_channel_secret: string;
  liff_id: string;
  messaging_channel_id: string;
  messaging_channel_secret: string;
  channel_access_token: string;
  oa_basic_id: string;
  bot_user_id: string;
  auto_reply_enabled: boolean;
  auto_reply_text: string;
};

type UserLink = {
  id: string;
  tenant_slug: string;
  line_user_id: string;
  display_name: string;
  friend_flag: boolean;
  authorized_at: string;
};

const emptyForm: Omit<Tenant, "id"> = {
  slug: "",
  name: "",
  status: "active",
  login_channel_id: "",
  login_channel_secret: "",
  liff_id: "",
  messaging_channel_id: "",
  messaging_channel_secret: "",
  channel_access_token: "",
  oa_basic_id: "",
  bot_user_id: "",
  auto_reply_enabled: true,
  auto_reply_text: "已收到您的消息，顾问会尽快回复。",
};

export default function AdminLine() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [users, setUsers] = useState<UserLink[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pushTo, setPushTo] = useState("");
  const [pushText, setPushText] = useState("您好，这是一条来自 O-Link 的测试消息。");
  const [saving, setSaving] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const selectedSlug = editingId
    ? tenants.find((row) => row.id === editingId)?.slug || form.slug
    : form.slug || "platform";

  const webhookUrl = useMemo(
    () => `${origin}/api/line/webhook?tenant=${encodeURIComponent(selectedSlug || "platform")}`,
    [origin, selectedSlug],
  );
  const callbackUrl = useMemo(() => `${origin}/api/line/oauth/callback`, [origin]);
  const oaIdForQr =
    form.oa_basic_id.trim() || tenants.find((row) => row.slug === selectedSlug)?.oa_basic_id || "";
  const addFriendUrl = buildLineAddFriendUrl(oaIdForQr);

  const load = async () => {
    const sb = getSupabase();
    if (!sb) {
      setError("Supabase 未配置");
      setLoading(false);
      return;
    }
    const [tenantRes, userRes] = await Promise.all([
      sb.from("line_tenants").select("*").order("created_at", { ascending: true }),
      sb
        .from("line_user_links")
        .select("id, tenant_slug, line_user_id, display_name, friend_flag, authorized_at")
        .order("authorized_at", { ascending: false })
        .limit(100),
    ]);
    if (tenantRes.error) {
      setError(
        tenantRes.error.message.includes("does not exist")
          ? "尚未执行 LINE 表结构。请在 Supabase SQL Editor 运行 supabase/migrations/line_oauth.sql"
          : tenantRes.error.message,
      );
      setLoading(false);
      return;
    }
    setError("");
    setTenants((tenantRes.data ?? []) as Tenant[]);
    setUsers((userRes.data ?? []) as UserLink[]);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const onEdit = (row: Tenant) => {
    setEditingId(row.id);
    setForm({
      slug: row.slug,
      name: row.name,
      status: row.status,
      login_channel_id: row.login_channel_id,
      login_channel_secret: row.login_channel_secret,
      liff_id: row.liff_id,
      messaging_channel_id: row.messaging_channel_id,
      messaging_channel_secret: row.messaging_channel_secret,
      channel_access_token: row.channel_access_token,
      oa_basic_id: row.oa_basic_id,
      bot_user_id: row.bot_user_id,
      auto_reply_enabled: row.auto_reply_enabled,
      auto_reply_text: row.auto_reply_text,
    });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    setSaving(true);
    const payload = {
      ...form,
      slug: form.slug.trim(),
      name: form.name.trim(),
      updated_at: new Date().toISOString(),
    };
    const result = editingId
      ? await sb.from("line_tenants").update(payload).eq("id", editingId)
      : await sb.from("line_tenants").insert(payload);
    setSaving(false);
    if (result.error) {
      toast.error(result.error.message);
      return;
    }
    toast.success("已保存租户 LINE 通道");
    setEditingId(null);
    setForm(emptyForm);
    await load();
  };

  const onPush = async () => {
    const sb = getSupabase();
    if (!sb || !pushTo.trim() || !pushText.trim()) return;
    const { data } = await sb.auth.getSession();
    const token = data.session?.access_token;
    if (!token) {
      toast.error("请重新登录后台");
      return;
    }
    const res = await fetch("/api/line/push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ tenant: selectedSlug || "platform", to: pushTo.trim(), text: pushText.trim() }),
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok) {
      toast.error(json.error ?? "发送失败");
      return;
    }
    toast.success("已发送");
  };

  if (loading) return <p className="text-slate-500">加载中…</p>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">LINE 多租户授权</h2>
        <p className="mt-1 text-sm text-slate-500">
          每个租户对应一套 LINE Login + Messaging API 通道。用户完成 OAuth 并加好友后，即可向其收发消息。详见{" "}
          <code className="text-xs">docs/LINE_OAUTH_SETUP.md</code>
        </p>
      </div>

      {error ? <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">{error}</p> : null}

      <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600 space-y-2">
        <p>
          Callback URL（填到 LINE Login 通道）：
          <code className="ml-2 break-all text-xs">{callbackUrl || "（部署后显示）"}</code>
        </p>
        <p>
          Webhook URL（填到 Messaging API 通道）：
          <code className="ml-2 break-all text-xs">{webhookUrl || "（部署后显示）"}</code>
        </p>
        {addFriendUrl ? (
          <p>
            加好友链接（做成二维码给用户扫）：
            <code className="ml-2 break-all text-xs">{addFriendUrl}</code>
          </p>
        ) : (
          <p>填写官方账号 Basic ID（如 @olink）后，前台 /line/connect 会自动生成扫码加好友二维码。</p>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-3 py-2">Slug</th>
              <th className="px-3 py-2">名称</th>
              <th className="px-3 py-2">Login Channel</th>
              <th className="px-3 py-2">Messaging</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {tenants.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="px-3 py-2 font-mono text-xs">{row.slug}</td>
                <td className="px-3 py-2">{row.name}</td>
                <td className="px-3 py-2">{row.login_channel_id || "—"}</td>
                <td className="px-3 py-2">{row.messaging_channel_id || (row.channel_access_token ? "token" : "—")}</td>
                <td className="px-3 py-2">
                  <button type="button" className="text-slate-700 underline" onClick={() => onEdit(row)}>
                    编辑
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={onSubmit} className="max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-medium">{editingId ? "编辑租户" : "新增租户"}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Slug
            <input
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              placeholder="platform"
            />
          </label>
          <label className="text-sm">
            名称
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            LINE Login Channel ID
            <input
              value={form.login_channel_id}
              onChange={(e) => setForm({ ...form, login_channel_id: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            LINE Login Channel Secret
            <input
              type="password"
              value={form.login_channel_secret}
              onChange={(e) => setForm({ ...form, login_channel_secret: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            Messaging Channel ID
            <input
              value={form.messaging_channel_id}
              onChange={(e) => setForm({ ...form, messaging_channel_id: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            Messaging Channel Secret
            <input
              type="password"
              value={form.messaging_channel_secret}
              onChange={(e) => setForm({ ...form, messaging_channel_secret: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="text-sm sm:col-span-2">
            Channel Access Token（可选，留空则用 Channel Secret 现发短时 token）
            <input
              type="password"
              value={form.channel_access_token}
              onChange={(e) => setForm({ ...form, channel_access_token: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="text-sm">
            LIFF ID
            <input
              value={form.liff_id}
              onChange={(e) => setForm({ ...form, liff_id: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              placeholder="1234567890-AbcdEfgh"
            />
          </label>
          <label className="text-sm">
            官方账号 Basic ID
            <input
              value={form.oa_basic_id}
              onChange={(e) => setForm({ ...form, oa_basic_id: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              placeholder="@olink"
            />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.auto_reply_enabled}
            onChange={(e) => setForm({ ...form, auto_reply_enabled: e.target.checked })}
          />
          收到用户消息后自动回复
        </label>
        <label className="block text-sm">
          自动回复文案
          <textarea
            value={form.auto_reply_text}
            onChange={(e) => setForm({ ...form, auto_reply_text: e.target.value })}
            rows={2}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? "保存中…" : "保存"}
          </button>
          {editingId ? (
            <button
              type="button"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              取消
            </button>
          ) : null}
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-medium">已授权用户</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left text-slate-500">
              <tr>
                <th className="px-2 py-1">租户</th>
                <th className="px-2 py-1">昵称</th>
                <th className="px-2 py-1">User ID</th>
                <th className="px-2 py-1">好友</th>
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-2 py-1">{row.tenant_slug}</td>
                  <td className="px-2 py-1">{row.display_name || "—"}</td>
                  <td className="px-2 py-1">
                    <button type="button" className="font-mono text-xs underline" onClick={() => setPushTo(row.line_user_id)}>
                      {row.line_user_id}
                    </button>
                  </td>
                  <td className="px-2 py-1">{row.friend_flag ? "是" : "否"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
          <input
            value={pushTo}
            onChange={(e) => setPushTo(e.target.value)}
            placeholder="LINE userId"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <input
            value={pushText}
            onChange={(e) => setPushText(e.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <button type="button" onClick={() => void onPush()} className="rounded-lg bg-[#06C755] px-4 py-2 text-sm font-medium text-white">
            推送消息
          </button>
        </div>
      </div>
    </div>
  );
}
