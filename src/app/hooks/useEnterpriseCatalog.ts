import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  fetchPublishedEnterpriseCatalog,
  isEnterpriseCatalogEnabled,
  type EnterpriseCatalogRow,
} from "../../lib/enterpriseCatalog";

export type EnterprisePreview = {
  id: string;
  name: string;
  region: string;
  industry: string;
  segments: string[];
  summary: string;
};

export function useEnterpriseCatalog() {
  const { i18n } = useTranslation();
  const [dbRows, setDbRows] = useState<EnterpriseCatalogRow[] | null>(null);
  const [loading, setLoading] = useState(isEnterpriseCatalogEnabled());
  const catalogEnabled = isEnterpriseCatalogEnabled();

  useEffect(() => {
    if (!catalogEnabled) {
      setLoading(false);
      setDbRows([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void fetchPublishedEnterpriseCatalog(i18n.language).then(({ data }) => {
      if (cancelled) return;
      setDbRows(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [catalogEnabled, i18n.language]);

  const items: EnterprisePreview[] = useMemo(() => {
    if (!dbRows) return [];
    return dbRows.map((r) => ({
      id: r.id,
      name: r.name,
      region: r.region,
      industry: r.industry,
      segments: r.segments,
      summary: r.summary,
    }));
  }, [dbRows]);

  return {
    items,
    loading,
    catalogEnabled,
    fromDatabase: catalogEnabled && items.length > 0,
  };
}
