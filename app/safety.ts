export const QUICK_EXIT_URL = "https://www.google.com";
export const DOUBLE_ESCAPE_WINDOW_MS = 1500;

/** Remove any state this app may have created. Cache and service-worker cleanup
 * is best-effort because leaving the page must never be delayed. */
export function clearLocalState(): void {
  try {
    window.sessionStorage.clear();
  } catch {
    // Storage may be unavailable in a hardened or private browser context.
  }

  try {
    window.localStorage.clear();
  } catch {
    // Storage may be unavailable in a hardened or private browser context.
  }

  try {
    if ("caches" in window) {
      void window.caches.keys().then((keys) =>
        Promise.all(keys.map((key) => window.caches.delete(key))),
      );
    }
  } catch {
    // Cache cleanup is best-effort; never prevent the exit.
  }

  try {
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(registrations.map((registration) => registration.unregister())),
        );
    }
  } catch {
    // Service-worker cleanup is best-effort; never prevent the exit.
  }
}

export function quickExit(): void {
  clearLocalState();
  window.location.replace(QUICK_EXIT_URL);
}
