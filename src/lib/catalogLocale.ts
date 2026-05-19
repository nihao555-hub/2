export type CatalogLocale = "zh" | "en" | "th";

export function normalizeCatalogLocale(locale: string): CatalogLocale {
  if (locale.startsWith("en")) return "en";
  if (locale.startsWith("th")) return "th";
  return "zh";
}

export const CATALOG_LOCALES: { id: CatalogLocale; label: string }[] = [
  { id: "zh", label: "中文" },
  { id: "en", label: "English" },
  { id: "th", label: "ไทย" },
];
