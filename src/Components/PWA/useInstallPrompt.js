import { useCallback, useSyncExternalStore } from "react";

/**
 * Membaca status pemasangan PWA.
 *
 * Event `beforeinstallprompt` ditangkap di src/main.jsx (sebelum React mount)
 * dan disimpan di `window.__deferredInstallPrompt`, lalu diumumkan lewat
 * CustomEvent `pwa-installable` / `pwa-installed`. Hook ini membaca nilai
 * window tersebut saat mount (bila event datang lebih dulu) dan berlangganan
 * ke CustomEvent-nya (bila event datang belakangan).
 */

const EVENTS = ["pwa-installable", "pwa-installed", "pwa-install-consumed"];

const ambilEvent = () =>
  typeof window === "undefined" ? null : window.__deferredInstallPrompt ?? null;

let snapshot = { canInstall: false, installed: false };
const getSnapshot = () => {
  const canInstall = Boolean(ambilEvent());
  const installed = typeof window !== "undefined" && window.__pwaInstalled === true;
  if (canInstall !== snapshot.canInstall || installed !== snapshot.installed) {
    snapshot = { canInstall, installed };
  }
  return snapshot;
};

const subscribe = (cb) => {
  EVENTS.forEach((n) => window.addEventListener(n, cb));
  return () => EVENTS.forEach((n) => window.removeEventListener(n, cb));
};

export const deteksiIOS = () => {
  if (typeof navigator === "undefined") return false;
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    // iPadOS 13+ mengaku sebagai Mac
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
};

export const deteksiStandalone = () => {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
};

export function useInstallPrompt() {
  const { canInstall, installed } = useSyncExternalStore(subscribe, getSnapshot);

  /** Tampilkan dialog instal bawaan browser. Mengembalikan true bila diterima. */
  const promptInstall = useCallback(async () => {
    const ev = ambilEvent();
    if (!ev) return false;
    ev.prompt();
    const pilihan = await ev.userChoice;
    // Event hanya bisa dipakai sekali.
    window.__deferredInstallPrompt = null;
    window.dispatchEvent(new CustomEvent("pwa-install-consumed"));
    return pilihan?.outcome === "accepted";
  }, []);

  return { canInstall, installed, promptInstall };
}
