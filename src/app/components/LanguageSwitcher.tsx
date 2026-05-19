import { useTranslation } from "react-i18next";
import { Languages, ChevronDown } from "lucide-react";
import { setStoredLanguage } from "../../i18n";

const langs = [
  { id: "zh", labelKey: "lang.zh" as const },
  { id: "en", labelKey: "lang.en" as const },
  { id: "th", labelKey: "lang.th" as const },
] as const;

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const raw = i18n.resolvedLanguage ?? i18n.language ?? "zh";
  const current = raw.startsWith("zh") ? "zh" : raw.startsWith("th") ? "th" : "en";

  return (
    <label className="inline-flex items-center gap-2 pointer-events-auto group">
      <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-gold">
        <Languages className="w-4 h-4" aria-hidden />
        语言
      </span>
      <span className="relative inline-flex items-center">
        <select
          value={current}
          onChange={(e) => setStoredLanguage(e.target.value as "zh" | "en" | "th")}
          aria-label={t("a11y.langSwitcher")}
          className="appearance-none min-h-[44px] min-w-[7.5rem] rounded-lg border-2 border-brand-gold/70 bg-white text-brand-surface text-sm font-semibold pl-3 pr-9 py-2 cursor-pointer shadow-[0_0_0_1px_rgba(193,160,103,0.35)] hover:border-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-elevated"
        >
          {langs.map((lng) => (
            <option key={lng.id} value={lng.id}>
              {t(lng.labelKey)}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-surface/70"
          aria-hidden
        />
      </span>
    </label>
  );
}
