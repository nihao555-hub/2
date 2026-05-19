import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { SupportChannel } from "../config/supportChannels";
import { buildChannelsFromEnv } from "../config/supportChannels";
import {
  DEFAULT_OFFICE_ADDRESS,
  fetchSiteSettings,
  resolveSupportChannels,
  type SiteSettingsMap,
} from "../../lib/siteSettings";
import { isSupabaseConfigured } from "../../lib/supabase";

type SiteSettingsContextValue = {
  channels: SupportChannel[];
  hasChannels: boolean;
  loading: boolean;
  settings: SiteSettingsMap;
  officeAddress: string;
  refresh: () => Promise<void>;
};

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettingsMap>({});
  const [channels, setChannels] = useState<SupportChannel[]>(() => buildChannelsFromEnv());
  const [loading, setLoading] = useState(isSupabaseConfigured());

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setSettings({});
      setChannels(buildChannelsFromEnv());
      setLoading(false);
      return;
    }
    setLoading(true);
    const map = await fetchSiteSettings();
    setSettings(map);
    setChannels(resolveSupportChannels(map));
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const officeAddress = useMemo(() => {
    const fromDb = settings.office_address?.trim();
    return fromDb || DEFAULT_OFFICE_ADDRESS;
  }, [settings.office_address]);

  const value = useMemo(
    () => ({
      channels,
      hasChannels: channels.length > 0,
      loading,
      settings,
      officeAddress,
      refresh,
    }),
    [channels, loading, settings, officeAddress, refresh],
  );

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSupportChannels(): SiteSettingsContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error("useSupportChannels must be used within SiteSettingsProvider");
  }
  return ctx;
}

export function useSiteSettings(): SiteSettingsContextValue {
  return useSupportChannels();
}
