import { useEffect, useState } from "react";

/**
 * true jika media query cocok. Dipakai untuk merender SATU layout saja
 * (kartu vs tabel) agar menu/modal tidak terduplikasi di elemen tersembunyi.
 */
export default function useMediaQuery(query) {
  const [cocok, setCocok] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const ubah = () => setCocok(mq.matches);
    ubah();
    mq.addEventListener?.("change", ubah);
    return () => mq.removeEventListener?.("change", ubah);
  }, [query]);

  return cocok;
}
