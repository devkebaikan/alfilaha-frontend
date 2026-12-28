/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";

const DURASI = 2000; // total animasi (ms)
const MULAI_KUNCI = 0.45; // porsi awal saat semua digit masih acak
const JEDA_ACAK = 60; // jarak antar pergantian angka (ms)

// Digit dikunci satu per satu dari kiri; karakter lain (titik, +) tetap.
const acak = (teks, progres) => {
  const jumlahDigit = teks.replace(/\D/g, "").length;
  let urutan = 0;
  return teks.replace(/\d/g, (digit) => {
    urutan += 1;
    const saatKunci = MULAI_KUNCI + (1 - MULAI_KUNCI) * (urutan / jumlahDigit);
    return progres >= saatKunci ? digit : Math.floor(Math.random() * 10);
  });
};

/* Angka teracak saat pertama kali terlihat di layar, lalu berhenti di nilai asli. */
const AngkaAcak = ({ teks, className = "" }) => {
  const ref = useRef(null);
  const [tampil, setTampil] = useState(() => teks.replace(/\d/g, "0"));

  useEffect(() => {
    const tanpaAnimasi =
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (tanpaAnimasi) {
      setTampil(teks);
      return undefined;
    }

    let timer;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const mulai = performance.now();
        timer = setInterval(() => {
          const progres = (performance.now() - mulai) / DURASI;
          if (progres >= 1) {
            clearInterval(timer);
            setTampil(teks);
          } else {
            setTampil(acak(teks, progres));
          }
        }, JEDA_ACAK);
      },
      { threshold: 0.6 },
    );
    observer.observe(ref.current);

    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [teks]);

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {/* Digit asli (transparan) menahan lebar, supaya teks tidak bergeser saat diacak */}
      <span aria-hidden="true" data-angka={tampil}>
        {[...teks].map((karakter, i) => (
          <span key={i} className="relative inline-block">
            <span className="invisible">{karakter}</span>
            <span className="absolute inset-0 flex justify-center">{tampil[i]}</span>
          </span>
        ))}
      </span>
      <span className="sr-only">{teks}</span>
    </span>
  );
};

export default AngkaAcak;
