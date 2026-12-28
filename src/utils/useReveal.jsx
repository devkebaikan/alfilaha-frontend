import { useEffect, useRef } from "react";

/**
 * Reveal on-scroll tanpa library — pengganti framer-motion
 * (whileInView + variants + AnimatePresence) untuk situs publik Alfilaha.
 *
 * Pola CSS (di src/index.css):
 *   .reveal            mulai opacity 0, y 24px
 *   .reveal.reveal-in  tampil (transisi CSS)
 *   .reveal-stagger-item  varian stagger, delay dit-set per anak
 *
 * Dua bentuk pemakaian:
 *   1) <Reveal> ... </Reveal>           satu elemen, fade-up saat inview
 *   2) <RevealGroup> ... </RevealGroup> kontainer; tiap anak berclass
 *      .reveal-stagger-item muncul beruntun (stagger) saat kontainer inview
 */

function pakaiObserver(el, onIn, onOut, opts) {
  if (typeof IntersectionObserver === "undefined") {
    // Browser lama: langsung tampil, jangan stuck di hidden.
    onIn && onIn();
    return () => {};
  }
  const io = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          onIn && onIn(entry);
        } else if (onOut) {
          onOut(entry);
        }
      }
    },
    {
      threshold: opts.threshold ?? 0.15,
      rootMargin: opts.rootMargin ?? "0px 0px -8% 0px",
    }
  );
  io.observe(el);
  return () => io.disconnect();
}

/** Satu elemen: tambah class .reveal + .reveal-in saat masuk viewport. */
export function Reveal({
  children,
  className = "",
  variant,
  as: Tag = "div",
  threshold,
  rootMargin,
  style,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.classList.add("reveal");
    if (variant) el.classList.add(variant);
    return pakaiObserver(
      el,
      () => el.classList.add("reveal-in"),
      null,
      { threshold, rootMargin }
    );
  }, [threshold, rootMargin, variant]);

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}

/**
 * Kontainer stagger: tiap anak .reveal-stagger-item diberi transition-delay
 * bertahap (step detik) lalu di-reveal serentak saat kontainer inview.
 * Satu IntersectionObserver untuk semua anak — hemat.
 */
export function RevealGroup({
  children,
  className = "",
  as: Tag = "div",
  threshold,
  rootMargin,
  step = 0.08,
  style,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll(".reveal-stagger-item"));
    if (items.length === 0) return;
    items.forEach((item, i) => {
      item.classList.add("reveal");
      item.style.transitionDelay = `${i * step}s`;
    });
    return pakaiObserver(
      el,
      () => items.forEach((i) => i.classList.add("reveal-in")),
      null,
      { threshold, rootMargin }
    );
  }, [threshold, rootMargin, step]);

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}

/**
 * Modal masuk (pengganti AnimatePresence + spring).
 * Render anak hanya saat `buka` true; masuk pakai .animasi-modal-masuk.
 * Exit tidak dianimasikan (simple) — acceptable trade-off tanpa library.
 */
export function ModalMasuk({ buka, children }) {
  if (!buka) return null;
  return <div className="animasi-modal-masuk">{children}</div>;
}
