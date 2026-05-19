import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import zh from "./locales/zh";
import en from "./locales/en";
import th from "./locales/th";

export const LANG_STORAGE_KEY = "olink-lang";

function initialLanguage(): string {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "zh" || saved === "en" || saved === "th") return saved;
  } catch {
    /* ignore */
  }
  return "zh";
}

export function setStoredLanguage(lng: "zh" | "en" | "th") {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lng);
  } catch {
    /* ignore */
  }
  void i18n.changeLanguage(lng);
}

function syncHtmlLang(lng: string) {
  const map: Record<string, string> = { zh: "zh-CN", en: "en", th: "th" };
  document.documentElement.lang = map[lng] ?? "zh-CN";
}

void i18n.use(initReactI18next).init({
  resources: {
    zh: { translation: zh },
    en: { translation: en },
    th: { translation: th },
  },
  lng: initialLanguage(),
  fallbackLng: {
    zh: ["zh"],
    en: ["en", "zh"],
    th: ["th", "en", "zh"],
    default: ["zh"],
  },
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

syncHtmlLang(i18n.language);
i18n.on("languageChanged", (lng) => {
  syncHtmlLang(lng);
});

export default i18n;
