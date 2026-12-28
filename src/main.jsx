import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import router from "./Router/Router.jsx";
import { RouterProvider } from "react-router-dom";
import { SiteProvider } from "./Context/SiteContext.jsx";
import { AuthProvider } from "./Context/AuthContext.jsx";
import { NotifikasiProvider } from "./Context/NotifikasiContext.jsx";
import { ThemeProvider } from "./Context/ThemeContext.jsx";
import { registerSW } from "virtual:pwa-register";
import ErrorBoundary from "./Components/ErrorBoundary.jsx";
// import { HelmetProvider } from "react-helmet-async";
// import HelmetChanger from "./Shared/Helmet/Helmet.jsx";

/* ── PWA ─────────────────────────────────────────────────────────────
   Tangkap `beforeinstallprompt` sedini mungkin, sebelum React mount, supaya
   tidak terlewat. Event disimpan di window dan diumumkan lewat CustomEvent;
   InstallPrompt membaca window.__deferredInstallPrompt saat mount dan
   mendengarkan event berikut bila datang belakangan. */
window.__deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); // tahan mini-infobar bawaan; kita tampilkan kartu sendiri
  window.__deferredInstallPrompt = e;
  if (import.meta.env.DEV) console.info("[PWA] beforeinstallprompt diterima.");
  window.dispatchEvent(new CustomEvent("pwa-installable"));
});
window.addEventListener("appinstalled", () => {
  window.__deferredInstallPrompt = null;
  window.__pwaInstalled = true;
  if (import.meta.env.DEV) console.info("[PWA] appinstalled: aplikasi terpasang.");
  window.dispatchEvent(new CustomEvent("pwa-installed"));
});

// Service worker: tetap didaftarkan (cache offline + autoUpdate), tanpa
// notifikasi apa pun ke pengunjung.
registerSW({
  immediate: true,
  onOfflineReady() {
    if (import.meta.env.DEV) console.info("[PWA] Konten tersimpan untuk offline.");
  },
  onRegisterError(err) {
    if (import.meta.env.DEV) console.warn("[PWA] Registrasi service worker gagal:", err);
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));

const mulai = () =>
  root.render(
    <React.StrictMode>
      {/* <HelmetProvider context={HelmetChanger}> */}
        <ErrorBoundary>
          <ThemeProvider>
            <AuthProvider>
              <SiteProvider>
                <NotifikasiProvider>
                  <RouterProvider router={router} />
                </NotifikasiProvider>
              </SiteProvider>
            </AuthProvider>
          </ThemeProvider>
        </ErrorBoundary>
        {/* </HelmetProvider> */}
    </React.StrictMode>,
  );

mulai();
