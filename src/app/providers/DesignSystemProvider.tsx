import { type ReactNode, useEffect, useState } from "react";
import { WixDesignSystemProvider } from "@wix/design-system";
import i18n from "../../i18n";

const localeMap: Record<string, string> = {
  zh: "zh-CN",
  en: "en",
  th: "th",
};

export default function DesignSystemProvider({ children }: { children: ReactNode }) {
  const [mobile, setMobile] = useState(false);
  const [locale, setLocale] = useState(() => localeMap[i18n.language] ?? i18n.language);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const syncMobile = () => setMobile(mq.matches);
    syncMobile();
    mq.addEventListener("change", syncMobile);

    const onLang = (lng: string) => {
      setLocale(localeMap[lng] ?? lng);
    };
    i18n.on("languageChanged", onLang);

    return () => {
      mq.removeEventListener("change", syncMobile);
      i18n.off("languageChanged", onLang);
    };
  }, []);

  return (
    <WixDesignSystemProvider as="div" className="min-h-[100dvh]" mobile={mobile} locale={locale}>
      {children}
    </WixDesignSystemProvider>
  );
}
