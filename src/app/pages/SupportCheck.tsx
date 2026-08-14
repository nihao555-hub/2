import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import LineScanConnectCard, { resolveLineOaId } from "../components/LineScanConnectCard";
import { useSiteSettings } from "../contexts/SiteSettingsContext";
import {
  isValidLeadPhone,
  normalizePhoneForLead,
  openSupportChat,
  SUPPORT_CHECK_DEMO_LINE_ID,
} from "../../lib/chatLead";
import { isLeadStorageEnabled, submitChatLead } from "../../lib/leads";
import { buildLineAddFriendUrl } from "../../lib/line/addFriend";

function StatusPill({ ok, okLabel, badLabel }: { ok: boolean; okLabel: string; badLabel: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        ok ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"
      }`}
    >
      {ok ? okLabel : badLabel}
    </span>
  );
}

export default function SupportCheck() {
  const { settings } = useSiteSettings();
  const [params] = useSearchParams();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<string>("");

  const storageOn = isLeadStorageEnabled();
  const liveLineId = resolveLineOaId(undefined, settings.line_id);
  const hasLiveLine = Boolean(buildLineAddFriendUrl(liveLineId));

  const autoOpen = params.get("open") === "1";

  useEffect(() => {
    document.title = "客服系统自检 · O-Link";
  }, []);

  useEffect(() => {
    if (!autoOpen) return;
    const timer = window.setTimeout(() => openSupportChat(), 400);
    return () => window.clearTimeout(timer);
  }, [autoOpen]);

  const storageHint = useMemo(
    () =>
      storageOn
        ? "留言会写入后台「咨询线索」。提交后可到 /admin/leads 核对。"
        : "当前未配置 Supabase，留言不会入库，但表单仍会走完校验并弹出成功提示。",
    [storageOn],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const p = normalizePhoneForLead(phone);
    if (!n) {
      setResult("缺少称呼");
      toast.error("请填写称呼");
      return;
    }
    if (!isValidLeadPhone(p)) {
      setResult("手机号无效");
      toast.error("请填写有效的手机号");
      return;
    }
    if (storageOn) {
      const saved = await submitChatLead(n, p);
      if (!saved.ok) {
        setResult("入库失败");
        toast.error("提交失败，请稍后再试");
        return;
      }
      setResult("已提交并入库");
    } else {
      setResult("界面提交成功（未入库）");
    }
    toast.success("已收到，我们会尽快与您联系");
    setName("");
    setPhone("");
  };

  return (
    <div
      data-testid="support-check-page"
      className="pt-[calc(5rem+env(safe-area-inset-top,0px))] min-h-screen bg-[#f7f6f3]"
    >
      <section className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">Support Check</p>
        <h1 className="mt-2 font-[Cormorant_Garamond,Georgia,serif] text-3xl font-semibold text-brand-navy">
          客服系统自检
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-600">
          打开本页即可核对右下角客服浮窗、留言表单和 LINE 扫码加好友是否正常。点下面按钮会立刻弹出客服窗口。
        </p>

        <ul className="mt-8 space-y-3 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm text-sm">
          <li className="flex items-start justify-between gap-3" data-testid="support-check-fab">
            <div>
              <p className="font-medium text-brand-navy">右下角客服浮窗</p>
              <p className="mt-0.5 text-xs text-neutral-500">金色圆形按钮，打开后可留言；配了 LINE ID 时底部会出码。</p>
            </div>
            <StatusPill ok okLabel="已挂载" badLabel="缺失" />
          </li>
          <li className="flex items-start justify-between gap-3" data-testid="support-check-storage">
            <div>
              <p className="font-medium text-brand-navy">留言入库</p>
              <p className="mt-0.5 text-xs text-neutral-500">{storageHint}</p>
            </div>
            <StatusPill ok={storageOn} okLabel="已配置" badLabel="未配置" />
          </li>
          <li className="flex items-start justify-between gap-3" data-testid="support-check-line">
            <div>
              <p className="font-medium text-brand-navy">线上 LINE 官方账号</p>
              <p className="mt-0.5 text-xs text-neutral-500">
                {hasLiveLine
                  ? `当前 ID：@${liveLineId.replace(/^@+/, "")}。后台「联系方式」或环境变量 VITE_LINE_ID。`
                  : "尚未填写 LINE ID，前台浮窗暂时不出码。本页下方用演示账号画出二维码，确认扫码组件本身可用。"}
              </p>
            </div>
            <StatusPill ok={hasLiveLine} okLabel="已配置" badLabel="未配置" />
          </li>
        </ul>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            data-testid="support-check-open-fab"
            onClick={() => openSupportChat()}
            className="inline-flex h-11 items-center rounded-xl bg-brand-gold px-4 text-sm font-semibold text-brand-surface hover:bg-brand-gold-hover"
          >
            打开右下角客服
          </button>
          <Link
            to="/line/connect"
            className="inline-flex h-11 items-center rounded-xl border border-black/10 bg-white px-4 text-sm font-medium text-brand-navy"
          >
            打开扫码加好友页
          </Link>
        </div>

        <div
          data-testid="support-check-demo-qr"
          className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm"
        >
          <h2 className="text-base font-semibold text-brand-navy">LINE 扫码组件（演示）</h2>
          <p className="mt-1 text-xs text-neutral-500">
            使用演示 ID {SUPPORT_CHECK_DEMO_LINE_ID}，不依赖后台配置。真实客服请在后台填写你们自己的官方账号。
          </p>
          <div className="mt-4">
            <LineScanConnectCard oaId={SUPPORT_CHECK_DEMO_LINE_ID} />
          </div>
        </div>

        <form
          data-testid="support-check-lead-form"
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm space-y-3"
        >
          <h2 className="text-base font-semibold text-brand-navy">留言表单（与浮窗同一套校验）</h2>
          <p className="text-xs text-neutral-500">{storageHint}</p>
          <label className="block text-sm">
            <span className="sr-only">称呼</span>
            <input
              id="support-check-name"
              name="support-check-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="称呼"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/30"
            />
          </label>
          <label className="block text-sm">
            <span className="sr-only">手机号</span>
            <input
              id="support-check-phone"
              name="support-check-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="手机号"
              type="tel"
              inputMode="tel"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/30"
            />
          </label>
          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center rounded-xl bg-brand-navy text-sm font-semibold text-white hover:opacity-95"
          >
            提交给顾问
          </button>
          {result ? (
            <p data-testid="support-check-result" className="text-sm font-medium text-brand-navy">
              {result}
            </p>
          ) : null}
        </form>
      </section>
    </div>
  );
}
