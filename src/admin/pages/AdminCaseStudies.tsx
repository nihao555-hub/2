import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { CATALOG_LOCALES, type CatalogLocale } from "../../lib/catalogLocale";
import { deleteCaseStudy, fetchAllCaseStudies, isCaseStudiesEnabled, type CaseStudyRow } from "../../lib/caseStudies";

export default function AdminCaseStudies() {
  const [localeFilter, setLocaleFilter] = useState<CatalogLocale>("zh");
  const [rows, setRows] = useState<CaseStudyRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!isCaseStudiesEnabled()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await fetchAllCaseStudies(localeFilter);
    if (error) toast.error(error);
    setRows(data);
    setLoading(false);
  }, [localeFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const onDelete = async (id: string, title: string) => {
    if (!window.confirm(`确定删除案例「${title}」？`)) return;
    const result = await deleteCaseStudy(id);
    if (!result.ok) {
      toast.error(result.error ?? "删除失败");
      return;
    }
    toast.success("已删除");
    void load();
  };

  if (!isCaseStudiesEnabled()) {
    return (
      <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm">
        请配置 Supabase 并在 SQL 编辑器执行 schema 中的 case_studies 表后刷新。
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">案例库</h1>
          <p className="text-sm text-slate-500 mt-1">管理 /cases 页面展示的服务案例，支持多语言。</p>
        </div>
        <Link
          to="/admin/cases/new/edit"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800"
        >
          新增案例
        </Link>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        {CATALOG_LOCALES.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLocaleFilter(l.id)}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              localeFilter === l.id ? "bg-slate-800 text-white" : "bg-white border border-slate-200"
            }`}
          >
            {l.label}
          </button>
        ))}
        <a href="/cases" target="_blank" rel="noreferrer" className="ml-auto text-sm text-blue-600 hover:underline">
          预览前台 →
        </a>
      </div>

      {loading ? (
        <p className="text-slate-500">加载中…</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500 text-sm">该语言暂无案例。</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900 truncate">{row.content.headerTitle}</p>
                <p className="text-xs text-slate-500 mt-1">
                  排序 {row.sort_order} · {row.published ? "已发布" : "草稿"} · {row.content.tabLabel ?? "—"}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Link
                  to={`/admin/cases/${row.id}/edit`}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
                >
                  编辑
                </Link>
                <button
                  type="button"
                  onClick={() => void onDelete(row.id, row.content.headerTitle)}
                  className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 text-sm hover:bg-red-50"
                >
                  删除
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
