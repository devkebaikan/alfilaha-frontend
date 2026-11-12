import { useState, useEffect } from "react";
import DonationInnerCard from "./DonationInnerCard";
<<<<<<< HEAD
import BreadCrumb from "../../../Shared/BreadCrumb/BreadCrumb";
import { FaArrowRightLong } from "react-icons/fa6";

const DonationData = [
  {
    id: 1,
    donateImg: donateImg,
    donateUrl: "/https://beramalbersama.com/home",
    imgButton: "Donate Now",
    donateTitle: "Fund Raising For Tree Plantation - 2024",
    donateDesc:
      "Cultivate worldwide tailers through nature professionally engineer high",
    donatePercent: "85",
    percentTitle: "Raised :",
    percentNumber: "$780.00",
    percentTitle2: "Gaol :",
    percentNumber2: "$1000.00",
  },
  {
    id: 2,
    donateImg: donateImg2,
    donateUrl: "/https://beramalbersama.com/home",
    imgButton: "Donate Now",
    donateTitle: "Fund Raising For Forest Recycling & Repair",
    donateDesc:
      "Cultivate worldwide tailers through nature professionally engineer high",
    donatePercent: "80",
    percentTitle: "Raised :",
    percentNumber: "$700.00",
    percentTitle2: "Gaol :",
    percentNumber2: "$1000.00",
  },
  {
    id: 3,
    donateImg: donateImg3,
    donateUrl: "/https://beramalbersama.com/home",
    imgButton: "Donate Now",
    donateTitle: "Environmental Dust Cleaning & Recycling",
    donateDesc:
      "Cultivate worldwide tailers through nature professionally engineer high",
    donatePercent: "90",
    percentTitle: "Raised :",
    percentNumber: "$880.00",
    percentTitle2: "Gaol :",
    percentNumber2: "$1000.00",
  },
  {
    id: 4,
    donateImg: donateImg4,
    donateUrl: "/https://beramalbersama.com/home",
    imgButton: "Donate Now",
    donateTitle: "Fund Raising For Renewable Energy Poor Peaples",
    donateDesc:
      "Cultivate worldwide tailers through nature professionally engineer high",
    donatePercent: "85",
    percentTitle: "Raised :",
    percentNumber: "$780.00",
    percentTitle2: "Gaol :",
    percentNumber2: "$1000.00",
  },
  {
    id: 5,
    donateImg: donateImg5,
    donateUrl: "/https://beramalbersama.com/home",
    imgButton: "Donate Now",
    donateTitle: "Donations for Plant Seedlings Orphan Peoples",
    donateDesc:
      "Cultivate worldwide tailers through nature professionally engineer high",
    donatePercent: "85",
    percentTitle: "Raised :",
    percentNumber: "$780.00",
    percentTitle2: "Gaol :",
    percentNumber2: "$1000.00",
  },
  {
    id: 6,
    donateImg: donateImg6,
    donateUrl: "/https://beramalbersama.com/home",
    imgButton: "Donate Now",
    donateTitle: "Fund Raising For Tree Plantation - 2024",
    donateDesc:
      "Cultivate worldwide tailers through nature professionally engineer high",
    donatePercent: "85",
    percentTitle: "Raised :",
    percentNumber: "$780.00",
    percentTitle2: "Gaol :",
    percentNumber2: "$1000.00",
  },
];
=======
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
>>>>>>> fa85a2a (add file)

const DonationInner = () => {
  const [donasi, setDonasi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDonasi = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/api/donasi?status=aktif`
      );
      if (!response.ok) {
        throw new Error("Gagal mengambil data donasi");
      }
      const data = await response.json();
      setDonasi(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching donasi:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonasi();
  }, []);

  // Calculate percentage
  const calculatePercent = (terkumpul, target) => {
    const percent = (parseFloat(terkumpul) / parseFloat(target)) * 100;
    return Math.min(Math.round(percent), 100).toString();
  };

  return (
    <div className="page-top-spacing">
      <section className="service relative pt-28 pb-[120px] bg-surface2 dark:bg-PrimaryColor-0/10 z-10">
        <div className="Container">
          <div className="text-center">
            <h1 className="font-AlbertSans font-bold text-[22px] leading-[1.3] sm:text-[38px] sm:leading-[48px] md:text-[40px] md:leading-[54px] lg:text-[32px] lg:leading-[42px] xl:text-[40px] xl:leading-[50px] 2xl:text-[46px] 2xl:leading-[56px] text-HeadingColor-0 mb-3 px-1 sm:px-2">
              Program Donasi <br />
              Untuk Lingkungan
            </h1>
            <p className="font-AlbertSans text-TextColor-0 max-w-2xl mx-auto mt-4">
              Dukung program kami untuk menjaga kelestarian lingkungan dan masa depan yang lebih baik
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin h-12 w-12 border-4 border-PrimaryColor-0 rounded-full border-t-transparent"></div>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="max-w-md mx-auto mt-10 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center">
              <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
              <p className="text-red-700 dark:text-red-300 font-medium mb-4">
                Gagal memuat data donasi
              </p>
              <button
                onClick={fetchDonasi}
                className="inline-flex items-center gap-2 px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors"
              >
                <FiRefreshCw className="w-4 h-4" />
                Coba Lagi
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && donasi.length === 0 && (
            <div className="max-w-md mx-auto mt-10 bg-gray-50 dark:bg-gray-800 rounded-lg p-8 text-center">
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiAlertCircle className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <p className="text-gray-600 dark:text-gray-400 font-medium mb-2">
                Belum Ada Program Donasi
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500">
                Program donasi akan ditampilkan di sini setelah admin menambahkannya
              </p>
            </div>
          )}

          {/* Donation Cards Grid */}
          {!loading && !error && donasi.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-7 mt-10 sm:mt-[60px]">
              {donasi.map((item) => (
                <div key={item.id}>
                  <DonationInnerCard
                    donateImg={item.gambar_url ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/uploads/${item.gambar_url}` : "/images/donation-4.png"}
                    donateTitle={item.judul}
                    donateDesc={item.deskripsi || ""}
                    donatePercent={calculatePercent(item.terkumpul, item.target)}
                    terkumpul={item.terkumpul}
                    target={item.target}
                    mitraNama={item.mitra_nama}
                    mitraLogo={item.mitra_logo_url ? `${import.meta.env.VITE_PUBLIC_API || "http://localhost:5000"}/uploads/${item.mitra_logo_url}` : null}
                    linkDonasi={item.link_donasi || "#"}
                    mataUang={item.mata_uang || "IDR"}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default DonationInner;
