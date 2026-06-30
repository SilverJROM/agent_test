export const apiBaseStorageKey = "agent_test.apiBase";
export const defaultApiBase = "/api";

export interface BrowserStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const normalizeApiBase = (value: string | null | undefined): string => {
  const trimmed = (value ?? "").trim();
  if (trimmed.length === 0) {
    return defaultApiBase;
  }

  const withoutTrailingSlash = trimmed.replace(/\/+$/, "");
  if (withoutTrailingSlash.startsWith("/")) {
    return withoutTrailingSlash || defaultApiBase;
  }

  try {
    const parsed = new URL(withoutTrailingSlash);
    const path = parsed.pathname === "/" ? "/api" : parsed.pathname.replace(/\/+$/, "");
    return `${parsed.origin}${path}`;
  } catch {
    return withoutTrailingSlash;
  }
};

export const loadApiBase = (storage: BrowserStorage | undefined): string => {
  if (!storage) {
    return defaultApiBase;
  }
  return normalizeApiBase(storage.getItem(apiBaseStorageKey));
};

export const saveApiBase = (storage: BrowserStorage | undefined, value: string): string => {
  const normalized = normalizeApiBase(value);
  storage?.setItem(apiBaseStorageKey, normalized);
  return normalized;
};
