import { useState, useEffect } from "react";
import { clipLogo } from "../../../utils/clipLogo";

const DonationInnerCard = ({
  donateImg,
  donateTitle,
  donateDesc,
  donatePercent,
  terkumpul,
  target,
  mitraNama,
  mitraLogo,
  linkDonasi,
  mataUang = "IDR",
}) => {
  const [processedLogo, setProcessedLogo] = useState(mitraLogo);

  useEffect(() => {
    let isMounted = true;
    if (mitraLogo) {
      clipLogo(mitraLogo, { fuzz: 35, maxSize: 512 })
        .then((res) => {
          if (isMounted && res) {
            setProcessedLogo(res);
          }
        })
        .catch(() => {
          // Fallback ke logo asli jika gagal
        });
    } else {
      setProcessedLogo(null);
    }
    return () => {
      isMounted = false;
    };
  }, [mitraLogo]);

  // Format currency
  const formatCurrency = (amount) => {
    const num = parseFloat(amount) || 0;
    if (mataUang === "IDR") {
      return `Rp ${num.toLocaleString("id-ID")}`;
    } else if (mataUang === "USD") {
      return `$${num.toLocaleString("en-US")}`;
    } else if (mataUang === "EUR") {
      return `€${num.toLocaleString("de-DE")}`;
    } else if (mataUang === "MYR") {
      return `RM ${num.toLocaleString("en-MY")}`;
    }
    return `${mataUang} ${num.toLocaleString()}`;
  };

  // Truncate long text to ~80 chars
  const truncateText = (text, max = 80) => {
    if (!text) return "";
    return text.length > max ? text.slice(0, max) + "…" : text;
  };

  return (
    <div className="alfilaha-card rounded-2xl flex flex-col h-full group w-full">
      <div className="relative z-10 overflow-hidden rounded-t-2xl h-[240px] sm:h-[280px] flex-shrink-0">
        <img
          decoding="async"
          loading="lazy"
          src={donateImg}
          alt={donateTitle}
          className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
        />
        {/* Tombol "Donasi Sekarang" saat hover disembunyikan sementara.
        <a
          href={linkDonasi}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inline-block text-center top-full left-1/2 -translate-x-1/2 group-hover:top-1/2 group-hover:-translate-y-1/2 font-AlbertSans rounded-full bg-PrimaryColor-0 text-white transition-all duration-500 px-6 sm:px-[30px] py-[14px] hover:bg-green-700"
        >
          Donasi Sekarang
        </a>
        */}
      </div>
      <div className="px-5 sm:px-[30px] pb-6 sm:pb-8 pt-5 sm:pt-6 bg-card flex-1 flex flex-col">
        <h3 className="font-AlbertSans font-semibold text-left text-xl sm:text-2xl pb-3 text-HeadingColor-0 transition-all duration-500 group-hover:text-PrimaryColor-0 truncate">
          {donateTitle}
        </h3>
        <p className="font-AlbertSans text-TextColor-0 mb-4 text-sm overflow-hidden">
          {truncateText(donateDesc)}
        </p>

        {/* Mitra Section */}
        {mitraNama && (
          <div className="flex items-center gap-3 mb-4">
            {processedLogo && (
              <img
                src={processedLogo}
                alt={mitraNama}
                className="w-10 h-10 object-contain rounded-lg p-1"
               loading="lazy" decoding="async" />
            )}
            <div className="min-w-0">
              <p className="text-xs text-TextColor-0 opacity-70">Mitra Galang Dana</p>
              <p className="font-AlbertSans font-medium text-sm text-HeadingColor-0 truncate">
                {mitraNama}
              </p>
            </div>
          </div>
        )}

        {/* Terkumpul & Target */}
        <div className="flex justify-between items-end mt-auto pt-4">
          <div>
            <p className="font-AlbertSans text-xs text-TextColor-0 mb-1">Terkumpul:</p>
            <p className="font-AlbertSans font-bold text-lg text-HeadingColor-0">
              {formatCurrency(terkumpul)}
            </p>
          </div>
          <div className="text-right">
            <p className="font-AlbertSans text-xs text-TextColor-0 mb-1">Target:</p>
            <p className="font-AlbertSans font-bold text-lg text-HeadingColor-0">
              {formatCurrency(target)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationInnerCard;
