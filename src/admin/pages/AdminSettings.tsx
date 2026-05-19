import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { DEFAULT_OFFICE_ADDRESS, fetchSiteSettings, saveSiteSettings } from "../../lib/siteSettings";
import { useSiteSettings } from "../../app/contexts/SiteSettingsContext";

export default function AdminSettings() {
  const { refresh } = useSiteSettings();
  const [whatsapp, setWhatsapp] = useState("");
  const [lineId, setLineId] = useState("");
  const [wechatId, setWechatId] = useState("");
  const [wechatUrl, setWechatUrl] = useState("");
  const [officeAddress, setOfficeAddress] = useState(DEFAULT_OFFICE_ADDRESS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSiteSettings()
      .then((map) => {
        setWhatsapp(map.whatsapp_number ?? "");
        setLineId(map.line_id ?? "");
        setWechatId(map.wechat_id ?? "");
        setWechatUrl(map.wechat_url ?? "");
        setOfficeAddress(map.office_address?.trim() || DEFAULT_OFFICE_ADDRESS);
      })
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const result = await saveSiteSettings({
      whatsapp_number: whatsapp.trim(),
      line_id: lineId.trim(),
      wechat_id: wechatId.trim(),
      wechat_url: wechatUrl.trim(),
      office_address: officeAddress.trim(),
    });
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error ?? "保存失败");
      return;
    }
    await refresh();
    toast.success("已保存，前台刷新后生效");
  };

  if (loading) return <p className="text-slate-500">加载中…</p>;

  return (
    <form onSubmit={onSubmit} className="max-w-lg space-y-6 rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <h2 className="text-lg font-semibold">联系方式</h2>
        <p className="text-sm text-slate-500 mt-1">
          保存后同步至页脚与联系页。LINE / 微信号码仍可在前台「点击复制」区展示；电话与邮箱暂未启用。
        </p>
      </div>

      <label className="block text-sm">
        <span className="text-slate-600 font-medium">办公地址</span>
        <textarea
          value={officeAddress}
          onChange={(e) => setOfficeAddress(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm leading-relaxed"
          placeholder={DEFAULT_OFFICE_ADDRESS}
        />
      </label>

      <div className="border-t border-slate-100 pt-4 space-y-4">
        <p className="text-sm font-medium text-slate-700">客服渠道（前台悬浮图标）</p>
        <p className="text-xs text-slate-500 -mt-2">留空则回退到 .env 中的 VITE_* 变量。</p>
        <label className="block text-sm">
          <span className="text-slate-600">WhatsApp 号码（含国家码，纯数字）</span>
          <input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="66812345678"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">LINE ID</span>
          <input
            value={lineId}
            onChange={(e) => setLineId(e.target.value)}
            placeholder="@olink"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">微信号</span>
          <input
            value={wechatId}
            onChange={(e) => setWechatId(e.target.value)}
            placeholder="o-link_service"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-600">微信加好友链接（可选）</span>
          <input
            value={wechatUrl}
            onChange={(e) => setWechatUrl(e.target.value)}
            placeholder="https://u.wechat.com/…"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-slate-900 text-white px-4 py-2 text-sm font-medium disabled:opacity-60"
      >
        {saving ? "保存中…" : "保存"}
      </button>
    </form>
  );
}
