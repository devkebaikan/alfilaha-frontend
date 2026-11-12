/* eslint-disable react/prop-types */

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

  return (
    <div className="inline-block group">
      <div className="relative z-10 overflow-hidden rounded-t-md">
        <img
          decoding="async"
          loading="lazy"
          src={donateImg}
          alt={donateTitle}
          className="w-full h-[240px] sm:h-[280px] object-cover transition-all duration-500 group-hover:scale-105"
        />
        <a
          href={linkDonasi}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inline-block text-center top-full left-1/2 -translate-x-1/2 group-hover:top-1/2 group-hover:-translate-y-1/2 font-AlbertSans rounded-full bg-PrimaryColor-0 text-white transition-all duration-500 px-6 sm:px-[30px] py-[14px] hover:bg-green-700"
        >
          Donasi Sekarang
        </a>
      </div>
      <div className="px-5 sm:px-[30px] pb-6 sm:pb-8 pt-5 sm:pt-6 bg-card">
        <h3 className="font-AlbertSans font-semibold text-left text-xl sm:text-2xl pb-3 text-HeadingColor-0 transition-all duration-500 group-hover:text-PrimaryColor-0">
          {donateTitle}
        </h3>
        <p className="font-AlbertSans text-TextColor-0 mb-4 line-clamp-3">
          {donateDesc}
        </p>

        {/* Mitra Section */}
        {mitraNama && (
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
            {mitraLogo && (
              <img
                src={mitraLogo}
                alt={mitraNama}
                className="w-10 h-10 object-contain rounded"
              />
            )}
            <div>
              <p className="text-xs text-TextColor-0 opacity-70">Mitra Galang Dana</p>
              <p className="font-AlbertSans font-medium text-sm text-HeadingColor-0">
                {mitraNama}
              </p>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-4">
            <div
              className="bg-PrimaryColor-0 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${donatePercent}%` }}
            ></div>
          </div>
        </div>

        {/* Terkumpul & Target */}
        <div className="flex justify-between items-end mt-4">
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
