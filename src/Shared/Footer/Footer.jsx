import { Link } from "react-router-dom";
import footerLogo from "/images/logo.png";
import footerShape from "/images/footer-social-shape.png";
import { FaChevronRight, FaWhatsapp, FaInstagram } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";

const Footer = () => {
  // Link penting footer. Halaman/route-nya tetap ada, hanya daftar yang dirangkum.
  const platformLinks = [
    { label: "Paket Wisata", to: "/paket-wisata" },
    { label: "Pendaftaran Santri", to: "/pendaftaran" },
    { label: "Blog", to: "/blog_grid" },
    {
      label: "Al-Qur'an",
      href:
        import.meta.env.VITE_QURAN_URL || "https://ecopesantren.alfilaha.id/",
    },
    { label: "Hubungi Kami", to: "/contact" },
  ];

  return (
    <footer className="bg-[#252e29] relative z-10 overflow-hidden pb-[calc(72px+env(safe-area-inset-bottom))] lg:pb-0">
      <img
        decoding="async"
        loading="lazy"
        src={footerShape}
        draggable={false}
        className="absolute -z-10 -bottom-[70px] -right-[10px] animate-dance2"
      />

      <div className="Container">
        <div className="pt-10 sm:pt-14 xl:pt-16 pb-6 sm:pb-8">
          {/* Mobile: logo → Platform → Kontak. Desktop: 3 kolom rata atas. */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-x-5 sm:gap-x-8 xl:gap-x-10 gap-y-5 lg:gap-y-8 xl:gap-y-0 items-start">
            {/* Kolom 1: logo + deskripsi + ikon sosial */}
            <div className="lg:col-span-2 xl:col-span-1">
              <Link to={"/"} className="inline-block">
                <img
                  decoding="async"
                  loading="lazy"
                  src={footerLogo}
                  draggable={false}
                  className="h-10 sm:h-14 xl:h-16 w-auto object-contain"
                  alt="Alfilaha Footer Logo"
                />
              </Link>
              <p className="font-AlbertSans text-white mt-3 sm:mt-4 text-[14px] sm:text-base leading-relaxed opacity-90 max-w-prose">
                Pesantren, kebun, dan ruang belajar terbuka untuk keluarga,
                sekolah, dan komunitas.
              </p>
              <div className="flex gap-2 mt-4 sm:mt-5">
                <a
                  href="https://wa.me/6282135191782"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-white hover:border-PrimaryColor-0 hover:text-PrimaryColor-0 transition-colors"
                  aria-label="WhatsApp"
                >
                  <FaWhatsapp size={14} />
                </a>
                <a
                  href="https://www.instagram.com/alfilaha_id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-white hover:border-PrimaryColor-0 hover:text-PrimaryColor-0 transition-colors"
                  aria-label="Instagram"
                >
                  <FaInstagram size={14} />
                </a>
              </div>
            </div>

            {/* Kolom 2: Platform — menggantikan Halaman + Layanan */}
            <div className="min-w-0">
              <h6 className="font-AlbertSans font-medium text-white text-base relative pl-6 mb-4 before:absolute before:top-1/2 before:left-0 before:-translate-y-1/2 before:bg-PrimaryColor-0 before:w-[20px] before:h-[2px]">
                Platform
              </h6>
              <ul className="space-y-2.5">
                {platformLinks.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link to={link.to}>
                        <button className="flex items-start gap-1.5 font-AlbertSans text-[12px] lg:text-sm text-white text-left leading-snug transition-all duration-300 hover:text-PrimaryColor-0 opacity-70 hover:!opacity-100">
                          <FaChevronRight className="text-[9px] opacity-60 shrink-0 mt-[4px]" />
                          {link.label}
                        </button>
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-1.5 font-AlbertSans text-[12px] lg:text-sm text-white text-left leading-snug transition-all duration-300 hover:text-PrimaryColor-0 opacity-70 hover:!opacity-100"
                      >
                        <FaChevronRight className="text-[9px] opacity-60 shrink-0 mt-[4px]" />
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 3: Kontak */}
            <div className="min-w-0">
              <h6 className="font-AlbertSans font-medium text-white text-base relative pl-6 mb-4 before:absolute before:top-1/2 before:left-0 before:-translate-y-1/2 before:bg-PrimaryColor-0 before:w-[20px] before:h-[2px]">
                Kontak
              </h6>
              <div className="space-y-2.5">
                <a
                  href="https://wa.me/6282135191782"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-white text-sm hover:text-PrimaryColor-0 transition-colors"
                >
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-PrimaryColor-0/15 text-PrimaryColor-0 grid place-items-center">
                    <FaWhatsapp size={13} />
                  </span>
                  <span className="font-AlbertSans">+62 821-3519-1782</span>
                </a>
                <a
                  href="mailto:alfilaha.ecopesantren@gmail.com"
                  className="flex items-center gap-2.5 text-white text-sm hover:text-PrimaryColor-0 transition-colors break-all"
                >
                  <span className="w-8 h-8 shrink-0 rounded-lg bg-PrimaryColor-0/15 text-PrimaryColor-0 grid place-items-center">
                    <MdEmail size={14} />
                  </span>
                  <span className="font-AlbertSans text-[13px] sm:text-sm break-all">
                    alfilaha.ecopesantren@gmail.com
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Garis pemisah + hak cipta */}
        <div className="border-t border-white/10 py-5">
          <p className="font-AlbertSans text-white/60 text-sm text-center">
            © 2026 Alfilaha. Seluruh hak cipta dilindungi
            <span className="text-PrimaryColor-0"> Alfilaha</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
