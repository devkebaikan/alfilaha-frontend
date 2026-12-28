import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiInfo,
} from "react-icons/fi";

const DURASI = { success: 2500, info: 3500, warning: 3500, error: 4000 };
const FADE_MS = 250;
const MAKS_ADMIN_PESAN = 30;
const KUNCI_ADMIN_PESAN = "alfilaha-admin-notif-v3";
const MAKS_USIA_PESAN = 24 * 60 * 60 * 1000;
const KUNCI_MASUK = "alfilaha-notif-masuk-v1";

const buangKedaluwarsa = (list) => {
  if (!Array.isArray(list)) return [];
  const batas = Date.now() - MAKS_USIA_PESAN;
  return list.filter((p) => {
    const waktu = p && p.waktu ? new Date(p.waktu).getTime() : 0;
    return !waktu || waktu >= batas;
  });
};

const GAYA = {
  success: {
    ikonWadah:
      "border-PrimaryColor-0 bg-PrimaryColor-0/10 text-PrimaryColor-0",
    label: "Berhasil!",
  },
  error: {
    ikonWadah: "border-red-500 bg-red-50 text-red-500 dark:bg-red-500/10",
    label: "Gagal!",
  },
  warning: {
    ikonWadah:
      "border-amber-500 bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
    label: "Perhatian",
  },
  info: {
    ikonWadah:
      "border-sky-500 bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400",
    label: "Info",
  },
};

const IKON = {
  success: FiCheckCircle,
  error: FiAlertCircle,
  warning: FiAlertTriangle,
  info: FiInfo,
};

const NotifikasiContext = createContext(null);

const IkonNotif = ({ tipe }) => {
  if (tipe === "success") {
    return (
      <svg
        className="w-7 h-7 sm:w-8 sm:h-8"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="1.8"
          className="toast-cek-lingkaran"
        />
        <path
          d="M7.5 12.5l3 3 6-7"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="toast-cek-tanda"
        />
      </svg>
    );
  }
  const Ikon = IKON[tipe] || FiInfo;
  return <Ikon className="w-7 h-7 sm:w-8 sm:h-8" />;
};

export const NotifikasiProvider = ({ children }) => {
  const [notif, setNotif] = useState(null); // {mode:'toast'|'confirm', tipe, judul, pesan, closing, confirmText, cancelText, tone}
  const resolverRef = useRef(null);
  const timerRef = useRef(null);
  const hideRef = useRef(null);
  const idRef = useRef(0);
  // Toast yang datang saat dialog konfirmasi terbuka ditahan dulu,
  // supaya konfirmasi admin tidak ikut terbatalkan.
  const antreanRef = useRef([]);

  const clearTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current);
      hideRef.current = null;
    }
  }, []);

  const finishClose = useCallback((result) => {
    clearTimers();
    setNotif(null);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    if (resolve) resolve(result);
  }, [clearTimers]);

  const closeWithFade = useCallback((result) => {
    clearTimers();
    setNotif((prev) => {
      if (!prev) {
        const resolve = resolverRef.current;
        resolverRef.current = null;
        if (resolve) resolve(result);
        return null;
      }
      return { ...prev, closing: true, _result: result };
    });
    hideRef.current = setTimeout(() => {
      finishClose(result);
    }, FADE_MS);
  }, [clearTimers, finishClose]);

  // If confirm is replaced by a new notif, resolve previous as false
  const settlePending = useCallback((value) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    if (resolve) resolve(value);
  }, []);

  const tampilkan = useCallback((pesan, tipe = "success", opsi = {}) => {
    if (!pesan && !opsi.judul) return;
    if (resolverRef.current) {
      antreanRef.current = [...antreanRef.current, [pesan, tipe, opsi]].slice(-5);
      return;
    }
    clearTimers();
    const id = ++idRef.current;
    setNotif({
      id,
      mode: "toast",
      tipe,
      judul: opsi.judul || GAYA[tipe]?.label || "Notifikasi",
      pesan: pesan || "",
      closing: false,
    });
  }, [clearTimers]);

  // Tampilkan toast yang tertahan setelah dialog konfirmasi tertutup
  useEffect(() => {
    if (notif || resolverRef.current || antreanRef.current.length === 0) return;
    const [berikut, ...sisa] = antreanRef.current;
    antreanRef.current = sisa;
    tampilkan(...berikut);
  }, [notif, tampilkan]);

  const konfirmasi = useCallback((opsi = {}) => {
    settlePending(false);
    clearTimers();
    const id = ++idRef.current;
    const config = typeof opsi === "string" ? { pesan: opsi } : opsi;
    setNotif({
      id,
      mode: "confirm",
      tipe: config.tipe || "error",
      judul: config.judul || "Konfirmasi",
      pesan: config.pesan || "",
      confirmText: config.confirmText || "Ya",
      cancelText: config.cancelText || "Batal",
      tone: config.tone || "danger", // danger | primary
      closing: false,
    });
    return new Promise((resolve) => {
      resolverRef.current = resolve;
    });
  }, [clearTimers, settlePending]);

  // auto-dismiss untuk toast
  useEffect(() => {
    if (!notif || notif.mode !== "toast" || notif.closing) return;
    const durasi = DURASI[notif.tipe] ?? 3000;
    timerRef.current = setTimeout(() => {
      closeWithFade(true);
    }, durasi);
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [notif?.id, notif?.mode, notif?.tipe, notif?.closing, closeWithFade]);

  // bersihkan timer saat unmount
  useEffect(() => () => clearTimers(), [clearTimers]);

  // ── Pusat notifikasi admin (logika asli dipertahankan) ───────────
  const [adminPesan, setAdminPesan] = useState(() => {
    try {
      const mentah = JSON.parse(localStorage.getItem(KUNCI_ADMIN_PESAN));
      return buangKedaluwarsa(mentah).slice(0, MAKS_ADMIN_PESAN);
    } catch {
      return [];
    }
  });
  const listRef = useRef(adminPesan);
  const seq = useRef(0);

  const simpanAdminPesan = useCallback((pembaru) => {
    setAdminPesan((prev) => {
      const kasar = typeof pembaru === "function" ? pembaru(prev) : pembaru;
      const next = buangKedaluwarsa(kasar).slice(0, MAKS_ADMIN_PESAN);
      listRef.current = next;
      try {
        localStorage.setItem(KUNCI_ADMIN_PESAN, JSON.stringify(next));
      } catch {
        // localStorage diblokir — abaikan
      }
      return next;
    });
  }, []);

  const bacaPesan = useCallback(
    (id) =>
      simpanAdminPesan((prevList) =>
        prevList.map((p) => (p.id === id ? { ...p, dibaca: true } : p)),
      ),
    [simpanAdminPesan],
  );
  const bacaSemua = useCallback(
    () => simpanAdminPesan((prevList) => prevList.map((p) => ({ ...p, dibaca: true }))),
    [simpanAdminPesan],
  );
  const hapusPesan = useCallback(
    (id) => simpanAdminPesan((prevList) => prevList.filter((p) => p.id !== id)),
    [simpanAdminPesan],
  );
  const hapusSemuaPesan = useCallback(() => simpanAdminPesan([]), [simpanAdminPesan]);
  const belumDibaca = adminPesan.filter((p) => !p.dibaca).length;

  // rekam event masuk (dari luar panel admin)
  const catatPesanMasuk = useCallback(
    ({ kunci, tab, nama, satuan, jumlah }) => {
      const waktu = new Date().toISOString();
      const prevList = listRef.current;
      const idx = prevList.findIndex((p) => p.kunci === kunci && !p.dibaca);
      const total = idx >= 0 ? (prevList[idx].jumlah || 1) + jumlah : jumlah;
      const entri =
        idx >= 0
          ? { ...prevList[idx], waktu, jumlah: total }
          : {
              id: `${Date.now()}-${++seq.current}`,
              waktu,
              tipe: "info",
              kunci,
              pesan: nama,
              tab,
              dibaca: false,
              jumlah,
            };
      const next = buangKedaluwarsa([entri, ...prevList.filter((_, i) => i !== idx)]).slice(
        0,
        MAKS_ADMIN_PESAN,
      );
      listRef.current = next;
      simpanAdminPesan(next);
      const pesan = jumlah === 1 ? nama : `${jumlah} ${satuan || "data"} baru masuk.`;
      tampilkan(pesan, "info");
    },
    [simpanAdminPesan, tampilkan],
  );

  const pantauPesanMasuk = useCallback(
    (opsi) => {
      const { key, total } = opsi;
      if (!key || typeof total !== "number") return;
      let peta = {};
      try {
        peta = JSON.parse(localStorage.getItem(KUNCI_MASUK)) || {};
      } catch {
        peta = {};
      }
      const prev = peta[key];
      if (total === prev) return;
      peta[key] = total;
      try {
        localStorage.setItem(KUNCI_MASUK, JSON.stringify(peta));
      } catch {
        // abaikan
      }
      if (prev === undefined || total < prev) return;
      catatPesanMasuk({ ...opsi, kunci: key, jumlah: total - prev });
    },
    [catatPesanMasuk],
  );

  const api = useMemo(
    () => ({
      success: (p, o) => tampilkan(p, "success", o),
      error: (p, o) => tampilkan(p, "error", o),
      warning: (p, o) => tampilkan(p, "warning", o),
      info: (p, o) => tampilkan(p, "info", o),
      confirm: konfirmasi,
      // pusat notifikasi admin
      adminPesan,
      belumDibaca,
      bacaPesan,
      bacaSemua,
      hapusPesan,
      hapusSemuaPesan,
      pantauPesanMasuk,
    }),
    [
      tampilkan,
      konfirmasi,
      adminPesan,
      belumDibaca,
      bacaPesan,
      bacaSemua,
      hapusPesan,
      hapusSemuaPesan,
      pantauPesanMasuk,
    ],
  );

  const tipe = notif?.tipe || "info";
  const gaya = GAYA[tipe] || GAYA.info;

  return (
    <NotifikasiContext.Provider value={api}>
      {children}
      {notif && (
        <div
          className={`fixed inset-0 z-[1500] flex items-center justify-center p-4 ${
            notif.closing ? "toast-overlay-keluar" : ""
          }`}
          role={tipe === "error" || notif.mode === "confirm" ? "dialog" : "status"}
          aria-live={tipe === "error" ? "assertive" : "polite"}
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/45"
            onClick={() => {
              if (notif.mode === "confirm") return;
              if (tipe === "success") return;
              closeWithFade(true);
            }}
          />
          <div
            className={`relative bg-card border border-BorderColor2-0 rounded-2xl px-6 py-7 sm:px-7 sm:py-8 flex flex-col items-center text-center shadow-lg w-[85%] max-w-[300px] md:w-[360px] md:max-w-[360px] lg:w-[420px] lg:max-w-[420px] mx-auto z-10 font-AlbertSans ${
              notif.closing ? "toast-popup-keluar" : "animasi-modal-masuk"
            }`}
          >
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 flex items-center justify-center mb-4 ${gaya.ikonWadah}`}
            >
              <IkonNotif tipe={tipe} />
            </div>

            <h3 className="text-lg sm:text-xl font-semibold text-HeadingColor-0 mb-1.5">
              {notif.judul}
            </h3>
            {notif.pesan ? (
              <p className="text-sm sm:text-[15px] leading-relaxed text-TextColor-0 break-words">
                {notif.pesan}
              </p>
            ) : null}

            {notif.mode === "confirm" ? (
              <div className="mt-6 flex w-full gap-3">
                <button
                  type="button"
                  onClick={() => closeWithFade(false)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-BorderColor2-0 text-sm font-medium text-HeadingColor-0 bg-transparent"
                >
                  {notif.cancelText || "Batal"}
                </button>
                <button
                  type="button"
                  onClick={() => closeWithFade(true)}
                  className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold text-white ${
                    notif.tone === "primary"
                      ? "bg-PrimaryColor-0"
                      : "bg-red-600"
                  }`}
                >
                  {notif.confirmText || "Ya"}
                </button>
              </div>
            ) : tipe === "error" ? (
              <button
                type="button"
                onClick={() => closeWithFade(true)}
                className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl border border-BorderColor2-0 text-sm font-medium text-HeadingColor-0 bg-transparent"
              >
                Tutup
              </button>
            ) : null}
          </div>
        </div>
      )}
    </NotifikasiContext.Provider>
  );
};

export const useNotifikasi = () => {
  const ctx = useContext(NotifikasiContext);
  if (!ctx)
    throw new Error("useNotifikasi harus dipakai di dalam <NotifikasiProvider>");
  return ctx;
};
