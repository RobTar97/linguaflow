export interface KeyValueStorage {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

// Private windows and full disks refuse to store. The visit then works from memory.
const memory = new Map<string, unknown>();

export const browserStorage: KeyValueStorage = {
  get<T>(key: string, fallback: T): T {
    if (memory.has(key)) return memory.get(key) as T;
    try {
      const value = window.localStorage.getItem(key);
      return value ? (JSON.parse(value) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      memory.delete(key);
    } catch {
      memory.set(key, value);
    }
  },
  remove(key: string) {
    memory.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Nothing was stored.
    }
  },
};

/** Forgets everything Ask and Talk keeps in this browser, including names and room keys. */
export function eraseBrowserStorage() {
  memory.clear();
  try {
    for (const key of Object.keys(window.localStorage)) {
      if (/^linguaflow[-:]/.test(key)) window.localStorage.removeItem(key);
    }
  } catch {
    // Nothing was stored.
  }
}
