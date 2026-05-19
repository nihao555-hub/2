import type { TFunction } from "i18next";

/** i18next may return the key string when a nested object is missing — never call .map on that. */
export function tArray<T>(t: TFunction, key: string, fallback: readonly T[] = []): T[] {
  const raw = t(key, { returnObjects: true });
  if (Array.isArray(raw)) return raw as T[];
  return [...fallback];
}

export function tRecord<T extends Record<string, unknown>>(
  t: TFunction,
  key: string,
  fallback: T,
): T {
  const raw = t(key, { returnObjects: true });
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as T;
  return fallback;
}
