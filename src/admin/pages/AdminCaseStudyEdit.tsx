import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { CATALOG_LOCALES, type CatalogLocale } from "../../lib/catalogLocale";
import {
  EMPTY_CASE_SHOWCASE,
  fetchCaseStudyById,
  isCaseStudiesEnabled,
  isValidCaseShowcase,
  upsertCaseStudy,
} from "../../lib/caseStudies";
import type { CaseShowcase } from "../../app/components/case-study/CaseStudyShowcaseBlock";
import CaseStudyContentTables from "../components/CaseStudyContentTables";

export default function AdminCaseStudyEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [locale, setLocale] = useState<CatalogLocale>("zh");
  const [sortOrder, setSortOrder] = useState(0);
  const [published, setPublished] = useState(true);
  const [headerTitle, setHeaderTitle] = useState(EMPTY_CASE_SHOWCASE.headerTitle);
  const [tabLabel, setTabLabel] = useState(EMPTY_CASE_SHOWCASE.tabLabel ?? "");
  const [painTitle, setPainTitle] = useState(EMPTY_CASE_SHOWCASE.painTitle);
  const [resultsTitle, setResultsTitle] = useState(EMPTY_CASE_SHOWCASE.resultsTitle);
  const [imageKey, setImageKey] = useState<"manufacturing" | "retail" | "saas">(
    EMPTY_CASE_SHOWCASE.imageKey ?? "manufacturing",
  );
  const [painItems, setPainItems] = useState(EMPTY_CASE_SHOWCASE.painItems);
  const [results, setResults] = useState(EMPTY_CASE_SHOWCASE.results);
  const [steps, setSteps] = useState(EMPTY_CASE_SHOWCASE.steps);

  const applyShowcase = useCallback(
    (loc: CatalogLocale, order: number, pub: boolean, c: CaseShowcase) => {
      setLocale(loc);
      setSortOrder(order);
      setPublished(pub);
      setHeaderTitle(c.headerTitle);
      setTabLabel(c.tabLabel ?? "");
      setPainTitle(c.painTitle);
      setResultsTitle(c.resultsTitle);
      setImageKey(c.imageKey ?? "manufacturing");
      setPainItems(c.painItems);
      setResults(c.results);
      setSteps(c.steps);
    },
    [],
  );

  useEffect(() => {
    if (isNew || !id) return;
    if (!isCaseStudiesEnabled()) {
      setLoading(false);
      return;
    }
    void fetchCaseStudyById(id).then(({ data, error }) => {
      if (error) toast.error(error);
      if (!data) {
        toast.error("案例不存在");
        navigate("/admin/cases", { replace: true });
        return;
      }
      applyShowcase(data.locale, data.sort_order, data.published, data.content);
      setLoading(false);
    });
  }, [id, isNew, navigate, applyShowcase]);

  const buildContent = (): CaseShowcase | null => {
    const content: CaseShowcase = {
      headerTitle: headerTitle.trim(),
      tabLabel: tabLabel.trim() || undefined,
      painTitle: painTitle.trim(),
      resultsTitle: resultsTitle.trim(),
      imageKey,
      painItems,
      results,
      steps,
    };
    if (!isValidCaseShowcase(content)) {
      toast.error("请填写案例标题，并确保痛点、成果、步骤表格中至少各有一行有效内容");
      return null;
    }
    return content;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const content = buildContent();
    if (!content) return;

    setSaving(true);
    const result = await upsertCaseStudy({
      id: isNew ? undefined : id,
      locale,
      sort_order: sortOrder,
      published,
      content,
    });
    setSaving(false);

    if (!result.ok) {
      toast.error(result.error === "invalid_case_content" ? "内容结构无效" : (result.error ?? "保存失败"));
      return;
    }
    toast.success(isNew ? "案例已创建" : "已保存");
    navigate("/admin/cases");
  };

  if (!isCaseStudiesEnabled()) {
    return (
      <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm">
        请配置 Supabase 并执行 case_studies 表迁移。
      </p>
    );
  }

  if (loading) return <p className="text-slate-500">加载中…</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link to="/admin/cases" className="text-sm text-slate-500 hover:text-slate-800">
          ← 返回列表
        </Link>
        <h1 className="text-xl font-semibold">{isNew ? "新增案例" : "编辑案例"}</h1>
      </div>

      <form onSubmit={onSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block text-sm">
            <span className="text-slate-600">语言</span>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as CatalogLocale)}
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
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="flex items-end gap-2 text-sm pb-2">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            已发布
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-sm sm:col-span-2">
            <span className="text-slate-600">案例标题 *</span>
            <input
              value={headerTitle}
              onChange={(e) => setHeaderTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">导航标签</span>
            <input
              value={tabLabel}
              onChange={(e) => setTabLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">配图</span>
            <select
              value={imageKey}
              onChange={(e) => setImageKey(e.target.value as typeof imageKey)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            >
              <option value="manufacturing">制造业</option>
              <option value="retail">零售</option>
              <option value="saas">SaaS</option>
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">痛点区标题</span>
            <input
              value={painTitle}
              onChange={(e) => setPainTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-600">成果区标题</span>
            <input
              value={resultsTitle}
              onChange={(e) => setResultsTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            />
          </label>
        </div>

        <CaseStudyContentTables
          painItems={painItems}
          onPainChange={setPainItems}
          results={results}
          onResultsChange={setResults}
          steps={steps}
          onStepsChange={setSteps}
        />

        <p className="text-xs text-slate-500">在下方表格中增删行即可，无需手写 JSON。保存后前台 /cases 按语言与排序展示。</p>

        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
        >
          {saving ? "保存中…" : "保存"}
        </button>
      </form>
    </div>
  );
}
