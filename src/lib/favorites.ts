import { useSyncExternalStore } from "react";

// Favorites are saved in the customer's own browser, so she needs no account.
// They hold product slugs, the newest first.
const STORAGE_KEY = "damieh-favorites";

let favorites: string[] | null = null;
const listeners = new Set<() => void>();

function readFavorites(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((slug) => typeof slug === "string");
  } catch {
    return [];
  }
}

function getFavorites() {
  favorites ??= readFavorites();
  return favorites;
}

function subscribe(listener: () => void) {
  // Another tab changed the favorites
  function handleStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY) return;
    favorites = readFavorites();
    listener();
  }

  listeners.add(listener);
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function toggleFavorite(slug: string) {
  const current = getFavorites();
  favorites = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [slug, ...current];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // The browser blocks saving, so they stay until the page closes
  }
  listeners.forEach((listener) => listener());
}

// Gives null until the browser has read them
export function useFavorites() {
  return useSyncExternalStore(subscribe, getFavorites, () => null);
}
