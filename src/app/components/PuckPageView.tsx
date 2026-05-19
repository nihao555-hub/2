import { useEffect, useState, type ReactNode } from "react";
import { Render } from "@puckeditor/core";
import { useTranslation } from "react-i18next";
import {
  fetchPageContent,
  isPageContentEmpty,
  normalizeLocale,
  type PageSlug,
} from "../../lib/pageContent";
import { puckConfig } from "../../puck/config";
import type { Data } from "@puckeditor/core";

type Props = {
  slug: PageSlug;
  fallback: ReactNode;
  /** 已发布区块数少于此值时仍显示 fallback（避免只发布少量区块导致页面残缺） */
  minPublishedBlocks?: number;
};

export default function PuckPageView({ slug, fallback, minPublishedBlocks = 1 }: Props) {
  const { i18n } = useTranslation();
  const locale = normalizeLocale(i18n.language);
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchPageContent(slug, locale).then((row) => {
      if (cancelled) return;
      setData(row);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [slug, locale]);

  if (loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center text-neutral-400 text-sm">
        …
      </div>
    );
  }

  const blockCount = data?.content?.length ?? 0;
  if (!data || isPageContentEmpty(data) || blockCount < minPublishedBlocks) {
    return <>{fallback}</>;
  }

  return (
    <div className="w-full bg-white puck-page">
      <Render config={puckConfig} data={data} />
    </div>
  );
}
