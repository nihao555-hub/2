import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { tArray } from "../../i18n/safeT";
import type { CaseShowcase } from "../components/case-study/CaseStudyShowcaseBlock";
import { fetchPublishedCaseStudies, isCaseStudiesEnabled } from "../../lib/caseStudies";

export function useCaseShowcases() {
  const { t, i18n } = useTranslation();
  const [dbShowcases, setDbShowcases] = useState<CaseShowcase[] | null>(null);
  const [loading, setLoading] = useState(isCaseStudiesEnabled());

  const fallback = useMemo(() => tArray<CaseShowcase>(t, "casesPage.showcases"), [t]);

  useEffect(() => {
    if (!isCaseStudiesEnabled()) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetchPublishedCaseStudies(i18n.language).then(({ data }) => {
      if (cancelled) return;
      setDbShowcases(data.map((r) => r.content));
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [i18n.language]);

  const showcases = dbShowcases && dbShowcases.length > 0 ? dbShowcases : fallback;
  const fromDatabase = Boolean(dbShowcases && dbShowcases.length > 0);

  return { showcases, loading, fromDatabase };
}
