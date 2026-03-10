import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const REMEMBER_ME_KEY = "kartvizitapp-remember-me";
const SUPABASE_STORAGE_PREFIX = "sb-";

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase ortam degiskenleri eksik.");
}

function isBrowser() {
  return typeof window !== "undefined";
}

function getStorageKeys(storage) {
  const keys = [];

  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);

    if (key?.startsWith(SUPABASE_STORAGE_PREFIX)) {
      keys.push(key);
    }
  }

  return keys;
}

function getRememberPreference() {
  if (!isBrowser()) {
    return false;
  }

  return window.localStorage.getItem(REMEMBER_ME_KEY) === "true";
}

function getPrimaryStorage() {
  if (!isBrowser()) {
    return null;
  }

  return getRememberPreference() ? window.localStorage : window.sessionStorage;
}

function getSecondaryStorage() {
  if (!isBrowser()) {
    return null;
  }

  return getRememberPreference() ? window.sessionStorage : window.localStorage;
}

function moveSupabaseSession(source, target) {
  const keys = getStorageKeys(source);

  keys.forEach((key) => {
    const value = source.getItem(key);

    if (value !== null) {
      target.setItem(key, value);
      source.removeItem(key);
    }
  });
}

const authStorage = {
  getItem(key) {
    if (!isBrowser()) {
      return null;
    }

    return getPrimaryStorage()?.getItem(key) ?? getSecondaryStorage()?.getItem(key) ?? null;
  },
  setItem(key, value) {
    if (!isBrowser()) {
      return;
    }

    getSecondaryStorage()?.removeItem(key);
    getPrimaryStorage()?.setItem(key, value);
  },
  removeItem(key) {
    if (!isBrowser()) {
      return;
    }

    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

export function setRememberPreference(rememberMe) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(REMEMBER_ME_KEY, String(rememberMe));

  if (rememberMe) {
    moveSupabaseSession(window.sessionStorage, window.localStorage);
  } else {
    moveSupabaseSession(window.localStorage, window.sessionStorage);
  }
}

export function clearStoredAuth() {
  if (!isBrowser()) {
    return;
  }

  authStorage.removeItem(`${SUPABASE_STORAGE_PREFIX}${new URL(supabaseUrl).hostname.split(".")[0]}-auth-token`);
  getStorageKeys(window.localStorage).forEach((key) => window.localStorage.removeItem(key));
  getStorageKeys(window.sessionStorage).forEach((key) => window.sessionStorage.removeItem(key));
}

export function readRememberPreference() {
  return getRememberPreference();
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    detectSessionInUrl: true,
    persistSession: true,
    storage: authStorage,
  },
});
