import type { CaseShowcase } from "../app/components/case-study/CaseStudyShowcaseBlock";
import { getSupabase, isSupabaseConfigured } from "./supabase";
import { normalizeCatalogLocale, type CatalogLocale } from "./catalogLocale";

export type CaseStudyRow = {
  id: string;
  created_at: string;
  updated_at: string;
  locale: CatalogLocale;
  sort_order: number;
  published: boolean;
  content: CaseShowcase;
};

export type CaseStudyInput = {
  locale: CatalogLocale;
  sort_order: number;
  published: boolean;
  content: CaseShowcase;
};

export function isCaseStudiesEnabled(): boolean {
  return isSupabaseConfigured();
}

export function isValidCaseShowcase(value: unknown): value is CaseShowcase {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.headerTitle === "string" &&
    typeof o.painTitle === "string" &&
    Array.isArray(o.painItems) &&
    typeof o.resultsTitle === "string" &&
    Array.isArray(o.results) &&
    Array.isArray(o.steps)
  );
}

export async function fetchPublishedCaseStudies(
  locale: string,
): Promise<{ data: CaseStudyRow[]; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { data: [], error: "supabase_not_configured" };

  const loc = normalizeCatalogLocale(locale);
  const { data, error } = await sb
    .from("case_studies")
    .select("*")
    .eq("locale", loc)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) return { data: [], error: error.message };
  return {
    data: (data ?? []).map((row) => ({
      ...row,
      content: row.content as CaseShowcase,
    })) as CaseStudyRow[],
  };
}

export async function fetchAllCaseStudies(
  locale?: CatalogLocale,
): Promise<{ data: CaseStudyRow[]; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { data: [], error: "supabase_not_configured" };

  let q = sb.from("case_studies").select("*").order("sort_order", { ascending: true });
  if (locale) q = q.eq("locale", locale);

  const { data, error } = await q;
  if (error) return { data: [], error: error.message };

  return {
    data: (data ?? []).map((row) => ({
      ...row,
      content: row.content as CaseShowcase,
    })) as CaseStudyRow[],
  };
}

export async function fetchCaseStudyById(
  id: string,
): Promise<{ data: CaseStudyRow | null; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { data: null, error: "supabase_not_configured" };

  const { data, error } = await sb.from("case_studies").select("*").eq("id", id).maybeSingle();
  if (error) return { data: null, error: error.message };
  if (!data) return { data: null };
  return {
    data: { ...data, content: data.content as CaseShowcase } as CaseStudyRow,
  };
}

export async function upsertCaseStudy(
  input: CaseStudyInput & { id?: string },
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  if (!isValidCaseShowcase(input.content)) {
    return { ok: false, error: "invalid_case_content" };
  }

  const row = {
    locale: input.locale,
    sort_order: input.sort_order,
    published: input.published,
    content: input.content,
    updated_at: new Date().toISOString(),
  };

  if (input.id) {
    const { error } = await sb.from("case_studies").update(row).eq("id", input.id);
    if (error) return { ok: false, error: error.message };
    return { ok: true, id: input.id };
  }

  const { data, error } = await sb.from("case_studies").insert(row).select("id").single();
  if (error) return { ok: false, error: error.message };
  return { ok: true, id: data?.id as string };
}

export async function deleteCaseStudy(id: string): Promise<{ ok: boolean; error?: string }> {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: "supabase_not_configured" };

  const { error } = await sb.from("case_studies").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export const EMPTY_CASE_SHOWCASE: CaseShowcase = {
  headerTitle: "案例分享：",
  tabLabel: "新案例",
  painTitle: "核心挑战",
  imageKey: "manufacturing",
  painItems: [
    { label: "挑战一", text: "描述…" },
    { label: "挑战二", text: "描述…" },
  ],
  resultsTitle: "最终成果",
  results: [
    { label: "指标一", highlight: "成果…" },
    { label: "指标二", highlight: "成果…" },
  ],
  steps: [
    { num: "01", title: "第一步", description: "说明…" },
    { num: "02", title: "第二步", description: "说明…" },
  ],
};
