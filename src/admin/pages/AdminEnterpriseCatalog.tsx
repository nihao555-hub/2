import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { CATALOG_LOCALES, type CatalogLocale } from "../../lib/catalogLocale";
import {
  deleteEnterpriseCatalog,
  fetchAllEnterpriseCatalog,
  isEnterpriseCatalogEnabled,
  parseSegmentsInput,
  upsertEnterpriseCatalog,
  type EnterpriseCatalogRow,
} from "../../lib/enterpriseCatalog";

const emptyForm = {
  id: "",
  locale: "zh" as CatalogLocale,
  sort_order: 0,
  published: true,
  name: "",
  region: "",
  industry: "",
  segmentsText: "",
  summary: "",
};

export default function AdminEnterpriseCatalog() {
  const [localeFilter, setLocaleFilter] = useState<CatalogLocale>("zh");
  const [rows, setRows] = useState<EnterpriseCatalogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const load = useCallback(async () => {
    if (!isEnterpriseCatalogEnabled()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await fetchAllEnterpriseCatalog(localeFilter);
    if (error) toast.error(error);
    setRows(data);
    setLoading(false);
  }, [localeFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const openNew = () => {
    setForm({ ...emptyForm, locale: localeFilter });
    setPanelOpen(true);
  };

  const editRow = (row: EnterpriseCatalogRow) => {
    setForm({
      id: row.id,
      locale: row.locale,
      sort_order: row.sort_order,
      published: row.published,
      name: row.name,
      region: row.region,
      industry: row.industry,
      segmentsText: row.segments.join("，"),
      summary: row.summary,
    });
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setForm({ ...emptyForm, locale: localeFilter });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("请填写企业名称");
      return;
    }
    setSaving(true);
    const result = await upsertEnterpriseCatalog({
      id: form.id || undefined,
      locale: form.locale,
      sort_order: form.sort_order,
      published: form.published,
      name: form.name,
      region: form.region,
      industry: form.industry,
      segments: parseSegmentsInput(form.segmentsText),
      summary: form.summary,
    });
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error ?? "保存失败");
      return;
    }
    toast.success(form.id ? "已更新" : "已添加");
    closePanel();
    void load();
  };

  const onDelete = async (id: string, name: string) => {
    if (!window.confirm(`确定删除「${name}」？`)) return;
    const result = await deleteEnterpriseCatalog(id);
    if (!result.ok) {
      toast.error(result.error ?? "删除失败");
      return;
    }
    toast.success("已删除");
    if (form.id === id) closePanel();
    void load();
  };

  const togglePublished = async (row: EnterpriseCatalogRow) => {
    const result = await upsertEnterpriseCatalog({
      id: row.id,
      locale: row.locale,
      sort_order: row.sort_order,
      published: !row.published,
      name: row.name,
      region: row.region,
      industry: row.industry,
      segments: row.segments,
      summary: row.summary,
    });
    if (!result.ok) {
      toast.error(result.error ?? "更新失败");
      return;
    }
    void load();
  };

  if (!isEnterpriseCatalogEnabled()) {
    return (
      <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm">
        请配置 Supabase 并在 SQL 编辑器执行 schema 中的 enterprise_catalog 表后刷新。
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">企业库预览目录</h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            在下方表格维护对外展示企业；仅「已发布」条目会出现在前台 /enterprises 名录（字段均为表单/表格，无需 JSON）。
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 shrink-0"
        >
          <Plus className="w-4 h-4" />
          新增企业
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-slate-600">语言</span>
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
        <a href="/enterprises" target="_blank" rel="noreferrer" className="ml-auto text-sm text-blue-600 hover:underline">
          预览前台 →
        </a>
      </div>

      {loading ? (
        <p className="text-slate-500">加载中…</p>
      ) : rows.length === 0 ? (
        <p className="text-slate-500 text-sm rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
          该语言暂无条目，点击「新增企业」添加。
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm text-left min-w-[960px]">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wide">
              <tr>
                <th className="px-3 py-3 w-14">排序</th>
                <th className="px-3 py-3 min-w-[140px]">企业名称</th>
                <th className="px-3 py-3 min-w-[100px]">区域</th>
                <th className="px-3 py-3 min-w-[90px]">行业</th>
                <th className="px-3 py-3 min-w-[120px]">标签</th>
                <th className="px-3 py-3 min-w-[200px]">简介</th>
                <th className="px-3 py-3 w-20">发布</th>
                <th className="px-3 py-3 w-28">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2 tabular-nums text-slate-500">{row.sort_order}</td>
                  <td className="px-3 py-2 font-medium text-slate-900">{row.name}</td>
                  <td className="px-3 py-2 text-slate-600">{row.region || "—"}</td>
                  <td className="px-3 py-2 text-slate-600">{row.industry || "—"}</td>
                  <td className="px-3 py-2 text-slate-600 text-xs">
                    {row.segments.length ? row.segments.join(" · ") : "—"}
                  </td>
                  <td className="px-3 py-2 text-slate-600 text-xs leading-relaxed max-w-xs line-clamp-2">
                    {row.summary || "—"}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => void togglePublished(row)}
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        row.published
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {row.published ? "已发布" : "草稿"}
                    </button>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => editRow(row)}
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline text-xs mr-2"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      编辑
                    </button>
                    <button
                      type="button"
                      onClick={() => void onDelete(row.id, row.name)}
                      className="inline-flex items-center gap-1 text-red-600 hover:underline text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {panelOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button type="button" className="absolute inset-0 bg-black/30" aria-label="关闭" onClick={closePanel} />
          <form
            onSubmit={onSubmit}
            className="relative w-full max-w-md bg-white shadow-xl h-full overflow-y-auto flex flex-col"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <h2 className="font-semibold">{form.id ? "编辑企业" : "新增企业"}</h2>
              <button type="button" onClick={closePanel} className="p-2 rounded-lg hover:bg-slate-100" aria-label="关闭">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm col-span-2 sm:col-span-1">
                  <span className="text-slate-600">语言</span>
                  <select
                    value={form.locale}
                    onChange={(e) => setForm((f) => ({ ...f, locale: e.target.value as CatalogLocale }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  >
                    {CATALOG_LOCALES.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm">
                  <span className="text-slate-600">排序</span>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) || 0 }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                />
                已发布（前台可见）
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">企业名称 *</span>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  required
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm">
                  <span className="text-slate-600">区域</span>
                  <input
                    value={form.region}
                    onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                    placeholder="曼谷 · 邦纳"
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-slate-600">行业</span>
                  <input
                    value={form.industry}
                    onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                    placeholder="快消 / 分销"
                  />
                </label>
              </div>
              <label className="block text-sm">
                <span className="text-slate-600">标签（逗号或换行分隔）</span>
                <input
                  value={form.segmentsText}
                  onChange={(e) => setForm((f) => ({ ...f, segmentsText: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                  placeholder="渠道拓展, 达人带货"
                />
              </label>
              <label className="block text-sm">
                <span className="text-slate-600">简介</span>
                <textarea
                  value={form.summary}
                  onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                  rows={4}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 leading-relaxed"
                />
              </label>
            </div>

            <div className="sticky bottom-0 border-t border-slate-200 bg-white p-5 flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium disabled:opacity-60"
              >
                {saving ? "保存中…" : "保存"}
              </button>
              <button
                type="button"
                onClick={closePanel}
                className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
