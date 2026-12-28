import { useCallback, useEffect, useId, useRef, useState } from "react";
import { FiDownload, FiShare, FiX } from "react-icons/fi";
import {
  deteksiIOS,
  deteksiStandalone,
  useInstallPrompt,
} from "./useInstallPrompt";

const DISMISS_KEY = "alfilaha_install_dismissed"; // localStorage: timestamp saat ditutup
const SESSION_KEY = "alfilaha_install_shown"; // sessionStorage: sudah tampil di sesi ini
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000; // jangan tampil lagi selama 7 hari
const JEDA_MUNCUL = 2000; // tunggu ±2 detik sebelum kartu muncul
const DURASI_TAMPIL = 8000; // kartu hilang sendiri setelah 8 detik
const DURASI_ANIMASI = 300;

const IS_IOS = deteksiIOS();

const bacaStorage = (store, key) => {
  try {
    return store.getItem(key);
  } catch {
    return null; // storage bisa diblokir (mode privat)
  }
};
const tulisStorage = (store, key, value) => {
  try {
    store.setItem(key, value);
  } catch {
    /* abaikan */
  }
};

/**
 * Alasan kartu TIDAK boleh tampil ({ kode, pesan }), atau null bila boleh.
 * Catatan: flag dismiss hanya ditulis saat pengguna menekan X / Esc / Instal.
 * Hilang otomatis setelah 8 detik tidak menulis flag apa pun.
 */
const alasanTidakTampil = ({ canInstall, installed }) => {
  if (installed) return { kode: "installed", pesan: "aplikasi baru saja diinstal (event appinstalled)." };
  if (deteksiStandalone()) {
    return { kode: "standalone", pesan: "sudah berjalan sebagai aplikasi terinstal (display-mode: standalone)." };
  }
  const ditutup = Number(bacaStorage(localStorage, DISMISS_KEY)) || 0;
  if (Date.now() - ditutup <= DISMISS_MS) {
    const lagi = new Date(ditutup + DISMISS_MS).toLocaleString("id-ID");
    return {
      kode: "dismissed",
      pesan: `pernah ditutup pengguna (localStorage "${DISMISS_KEY}"); muncul lagi setelah ${lagi}.`,
    };
  }
  if (bacaStorage(sessionStorage, SESSION_KEY)) {
    return {
      kode: "session",
      pesan: `sudah tampil sekali di sesi/tab ini (sessionStorage "${SESSION_KEY}"). Reload di tab yang sama tidak memunculkannya lagi; buka tab baru atau hapus key itu.`,
    };
  }
  if (!canInstall && !IS_IOS) {
    return {
      kode: "no-event",
      pesan: "event beforeinstallprompt belum diterima dan ini bukan iOS. Penyebab umum: aplikasi sudah terinstal (cek chrome://apps), mode Incognito, atau Chrome menilai situs belum installable (cek DevTools > Application > Manifest).",
    };
  }
  return null;
};

// Helper uji, HANYA di development: ?forceInstall=1 mengabaikan semua
// penahan. Di production `import.meta.env.DEV` false sehingga kode ini mati.
const cekForce = () =>
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get("forceInstall") === "1";

const logDev = (...args) => {
  if (import.meta.env.DEV) console.info("[InstallPrompt]", ...args);
};

/**
 * Kartu ajakan memasang aplikasi (PWA) untuk web publik.
 * - Android/Chrome/Edge: tombol "Instal" memakai event `beforeinstallprompt`.
 * - iOS Safari: tanpa tombol Instal, berisi petunjuk "Tambah ke Layar Utama".
 */
const InstallPrompt = () => {
  const { canInstall, installed, promptInstall } = useInstallPrompt();
  const [terpasang, setTerpasang] = useState(false); // ada di DOM
  const [aktif, setAktif] = useState(false); // posisi akhir (untuk animasi masuk/keluar)
  const [jeda, setJeda] = useState(false); // hitung mundur dihentikan (hover/sentuh/fokus)
  const kartuRef = useRef(null);
  const sisaRef = useRef(DURASI_TAMPIL);
  const menutupRef = useRef(false);
  const judulId = useId();
  const deskId = useId();

  const [paksa] = useState(cekForce);
  const sudahTampilRef = useRef(false); // cegah tampil ulang dalam satu mount
  const alasanTerakhirRef = useRef("belum-dicek"); // agar log pertama selalu tercetak

  // Varian: tombol Instal bila event tersedia; selain itu kartu petunjuk
  // (iOS, atau mode ?forceInstall=1 tanpa event).
  const adaTombolInstal = !IS_IOS && canInstall;

  // Jadwalkan kemunculan ±2 detik setelah event tertangkap (atau setelah
  // halaman dibuka di iOS). Hanya sekali per sesi.
  useEffect(() => {
    if (terpasang || sudahTampilRef.current) return;
    const alasan = paksa ? null : alasanTidakTampil({ canInstall, installed });
    if (alasan?.kode !== alasanTerakhirRef.current) {
      alasanTerakhirRef.current = alasan?.kode;
      if (paksa) logDev("?forceInstall=1 aktif: semua penahan diabaikan.");
      // Event asli biasanya tiba ±1 detik setelah dimuat; "no-event" baru
      // dilaporkan bila tetap belum datang setelah 5 detik (lihat di bawah).
      else if (alasan && alasan.kode !== "no-event") logDev("Tidak ditampilkan:", alasan.pesan);
    }
    if (alasan) {
      if (!import.meta.env.DEV || alasan.kode !== "no-event") return;
      const t = setTimeout(() => logDev("Tidak ditampilkan:", alasan.pesan), 5000);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      const alasanBaru = paksa ? null : alasanTidakTampil({ canInstall, installed });
      if (alasanBaru) return logDev("Tidak ditampilkan:", alasanBaru.pesan);
      sudahTampilRef.current = true;
      if (!paksa) tulisStorage(sessionStorage, SESSION_KEY, "1");
      sisaRef.current = DURASI_TAMPIL;
      menutupRef.current = false;
      logDev(`Ditampilkan (varian ${IS_IOS ? "iOS" : canInstall ? "tombol Instal" : "petunjuk"}).`);
      setTerpasang(true);
    }, JEDA_MUNCUL);
    return () => clearTimeout(t);
  }, [canInstall, installed, terpasang, paksa]);

  // Animasi masuk: render dulu di posisi awal, lalu geser ke posisi akhir.
  useEffect(() => {
    if (!terpasang) return;
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setAktif(true)),
    );
    return () => cancelAnimationFrame(raf);
  }, [terpasang]);

  // Laporkan tinggi kartu ke <html> supaya tombol scroll-to-top (desktop)
  // bisa bergeser ke atas kartu dan tidak tertimpa.
  useEffect(() => {
    const el = kartuRef.current;
    if (!aktif || !el) return;
    const root = document.documentElement;
    const ukur = () => root.style.setProperty("--install-prompt-h", `${el.offsetHeight}px`);
    ukur();
    root.setAttribute("data-install-prompt", "");
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(ukur) : null;
    ro?.observe(el);
    return () => {
      ro?.disconnect();
      root.removeAttribute("data-install-prompt");
      root.style.removeProperty("--install-prompt-h");
    };
  }, [aktif]);

  const tutup = useCallback((simpanDismiss) => {
    if (menutupRef.current) return;
    menutupRef.current = true;
    if (simpanDismiss) tulisStorage(localStorage, DISMISS_KEY, String(Date.now()));
    setAktif(false);
    setTimeout(() => setTerpasang(false), DURASI_ANIMASI);
  }, []);

  // Hitung mundur 8 detik yang bisa dijeda; sisa waktu disimpan saat dijeda.
  useEffect(() => {
    if (!terpasang || jeda) return;
    const mulai = Date.now();
    const t = setTimeout(() => tutup(false), sisaRef.current);
    return () => {
      clearTimeout(t);
      sisaRef.current = Math.max(0, sisaRef.current - (Date.now() - mulai));
    };
  }, [terpasang, jeda, tutup]);

  // Esc untuk menutup.
  useEffect(() => {
    if (!terpasang) return;
    const onKey = (e) => e.key === "Escape" && tutup(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [terpasang, tutup]);

  // Sudah terpasang (event appinstalled) → sembunyikan.
  useEffect(() => {
    if (installed && terpasang) tutup(false);
  }, [installed, terpasang, tutup]);

  const instal = async () => {
    const diterima = await promptInstall();
    logDev(`Dialog instal ditutup: ${diterima ? "diterima" : "dibatalkan"}.`);
    tutup(true);
  };

  if (!terpasang) return null;

  const fokus =
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-PrimaryColor-0 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card-bg)]";

  return (
    <div
      ref={kartuRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby={judulId}
      aria-describedby={deskId}
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      onTouchStart={() => setJeda(true)}
      onTouchEnd={() => setJeda(false)}
      onTouchCancel={() => setJeda(false)}
      onFocus={() => setJeda(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setJeda(false);
      }}
      className={[
        // Mobile (<576) & tablet (576–991): di bawah, 12px di atas BottomNav
        // (termasuk tombol Donasi yang menonjol).
        // Tablet: tengah horizontal, lebar maks 460px. Desktop (≥992, tanpa
        // BottomNav): pojok kanan bawah 24px, lebar 380px.
        "fixed z-[700] left-3 right-3 mx-auto",
        "bottom-[calc(var(--bottom-nav-clearance)+12px+env(safe-area-inset-bottom))]",
        "sm:left-4 sm:right-4 sm:max-w-[460px]",
        "lg:left-auto lg:right-6 lg:mx-0 lg:w-[380px] lg:max-w-none lg:bottom-6",
        "overflow-hidden rounded-[20px] border border-line isolate",
        "bg-[color-mix(in_srgb,var(--card-bg)_96%,transparent)] backdrop-blur-xl",
        "shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_rgba(0,0,0,0.12),0_24px_48px_-12px_rgba(12,127,110,0.28)]",
        "transition-[opacity,transform] duration-300 motion-reduce:duration-150",
        aktif
          ? "opacity-100 translate-x-0 translate-y-0 ease-out"
          : // Mobile/tablet: dari bawah. Desktop: dari kanan.
            "opacity-0 translate-y-6 lg:translate-y-0 lg:translate-x-10 motion-reduce:!translate-x-0 motion-reduce:!translate-y-0 ease-in",
      ].join(" ")}
    >
      <button
        type="button"
        onClick={() => tutup(true)}
        aria-label="Tutup ajakan instal aplikasi"
        className={`absolute top-2 right-2 w-8 h-8 grid place-items-center rounded-full text-muted hover:text-ink hover:bg-surface2 transition-colors ${fokus}`}
      >
        <FiX size={16} />
      </button>

      <div
        className={`p-3.5 sm:p-4 lg:pr-3.5 flex flex-col gap-3 ${
          adaTombolInstal ? "lg:flex-row lg:items-end" : ""
        }`}
      >
        <div className="flex items-start gap-3 min-w-0 flex-1 pr-7">
          <img
            src="/icons/icon-192.png"
            alt=""
            width="48"
            height="48"
            decoding="async"
            className="w-12 h-12 shrink-0 object-contain"
          />
          <div className="min-w-0 pt-0.5">
            <h2 id={judulId} className="font-AlbertSans text-[15px] font-bold text-ink leading-snug">
              Instal Aplikasi Alfilaha
            </h2>
            <p id={deskId} className="font-AlbertSans text-[13px] text-muted leading-snug mt-0.5">
              {!adaTombolInstal ? (
                <>
                  Ketuk ikon{" "}
                  <span className="whitespace-nowrap font-semibold text-ink">
                    Bagikan
                    <FiShare
                      aria-hidden="true"
                      size={14}
                      className="inline-block align-[-2px] ml-1 text-PrimaryColor-0"
                    />
                  </span>{" "}
                  lalu pilih{" "}
                  <span className="font-semibold text-ink">Tambah ke Layar Utama</span>
                </>
              ) : (
                "Akses lebih cepat langsung dari layar utama"
              )}
            </p>
          </div>
        </div>

        {adaTombolInstal && (
          <div className="flex sm:justify-end lg:shrink-0">
            <button
              type="button"
              onClick={instal}
              className={`w-full sm:w-auto min-h-[44px] lg:min-h-[38px] px-5 lg:px-4 rounded-full bg-PrimaryColor-0 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#0a6b5d] transition-colors ${fokus}`}
            >
              <FiDownload size={15} aria-hidden="true" />
              Instal
            </button>
          </div>
        )}
      </div>

      {/* Penanda sisa waktu: berkurang selama 8 detik, berhenti saat dijeda.
          Ikut terpotong oleh sudut kartu (overflow-hidden pada kartu). */}
      <div className="h-1 bg-PrimaryColor-0/10" aria-hidden="true">
        <div
          className="h-full bg-PrimaryColor-0 origin-left animate-[alfilaha-install-progress_8000ms_linear_forwards]"
          style={{ animationPlayState: jeda ? "paused" : "running" }}
        />
      </div>
    </div>
  );
};

export default InstallPrompt;
