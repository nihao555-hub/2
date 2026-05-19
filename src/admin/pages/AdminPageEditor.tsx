import "@puckeditor/core/puck.css";
import { Puck } from "@puckeditor/core";
import type { Data } from "@puckeditor/core";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { toast } from "sonner";
import {
  EMPTY_DATA,
  fetchPageContent,
  isPageContentEmpty,
  normalizeLocale,
  savePageContent,
  type PageLocale,
  type PageSlug,
} from "../../lib/pageContent";
import { puckConfig } from "../../puck/config";
import { getDefaultPageData } from "../../puck/defaults";

const PAGE_LABELS: Record<PageSlug, string> = {
  home: "首页",
  services: "业务板块",
};

const LOCALE_LABELS: Record<PageLocale, string> = {
  zh: "中文",
  en: "English",
  th: "ไทย",
};

function parseSlug(raw: string | undefined): PageSlug | null {
  if (raw === "home" || raw === "services") return raw;
  return null;
}

export default function AdminPageEditor() {
  const { slug: rawSlug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const slug = parseSlug(rawSlug);
  const locale = normalizeLocale(searchParams.get("locale") ?? "zh") as PageLocale;

  const [data, setData] = useState<Data>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const previewUrl = useMemo(() => {
    if (!slug) return "/";
    return slug === "home" ? `/?lang=${locale}` : `/${slug}?lang=${locale}`;
  }, [slug, locale]);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    const row = await fetchPageContent(slug, locale);
    if (row && !isPageContentEmpty(row)) {
      setData(row);
    } else {
      setData(EMPTY_DATA);
    }
    setLoading(false);
  }, [slug, locale]);

  useEffect(() => {
    void load();
  }, [load]);

  const onPublish = async (next: Data) => {
    if (!slug) return;
    setSaving(true);
    const result = await savePageContent(slug, locale, next);
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error ?? "保存失败");
      return;
    }
    setData(next);
    toast.success("已发布到官网");
  };

  const loadDefaults = () => {
    if (!slug) return;
    setData(getDefaultPageData(slug, locale));
    toast.message("已载入默认区块，请点击右上角发布");
  };

  if (!slug) {
    return (
      <div className="p-6">
        <p className="text-red-600">无效页面</p>
        <Link to="/admin/pages" className="text-sm text-blue-600 mt-2 inline-block">
          返回列表
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-100 text-slate-600">
        加载编辑器…
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white">
      <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-2 shrink-0 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/admin/pages" className="text-sm text-slate-500 hover:text-slate-800 shrink-0">
            ← 页面列表
          </Link>
          <span className="text-sm font-semibold text-slate-900 truncate">
            {PAGE_LABELS[slug]} · {LOCALE_LABELS[locale]}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadDefaults}
            className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            载入默认区块
          </button>
          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            预览前台
          </a>
          <button
            type="button"
            onClick={() => navigate("/admin/pages")}
            className="text-sm px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            关闭
          </button>
          {saving ? <span className="text-xs text-slate-400">保存中…</span> : null}
        </div>
      </header>
      <div className="flex-1 min-h-0 puck-admin-editor">
        <Puck config={puckConfig} data={data} onChange={setData} onPublish={onPublish} />
      </div>
    </div>
  );
}
