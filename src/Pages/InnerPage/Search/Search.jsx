import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { FaArrowRightLong } from "react-icons/fa6";
import { IoSearch } from "react-icons/io5";
import { motion } from "framer-motion";
import BlogCard from "../BlogGrid/BlogCard";

const API = import.meta.env.VITE_PUBLIC_API;

const STATIC_PAGES = [
  {
    title: "Beranda Utama",
    path: "/",
    desc: "Halaman utama Alfilaha dengan sekilas informasi dan layanan",
    type: "Halaman",
  },
  {
    title: "Tentang Kami (About)",
    path: "/about",
    desc: "Informasi mengenai sejarah, visi, misi, dan tim profesional Alfilaha",
    type: "Halaman",
  },
  {
    title: "Layanan Pesantren",
    path: "/service",
    desc: "Layanan terbaik kami: penanaman pohon, restorasi hutan, daur ulang, komposting",
    type: "Layanan",
  },
  {
    title: "Kubus Alfilaha",
    path: "/kubus-alfilaha",
    desc: "Program unggulan dan inovatif Kubus Alfilaha untuk ketahanan pangan",
    type: "Program",
  },
  {
    title: "Paket Wisata Edukasi",
    path: "/paket-wisata",
    desc: "Daftar paket wisata edukasi alam, camping, outbond, dan edukasi pertanian",
    type: "Program",
  },
  {
    title: "Event & Kegiatan",
    path: "/event",
    desc: "Agenda dan kegiatan terdekat yang diadakan di lingkungan Alfilaha",
    type: "Halaman",
  },
  {
    title: "Galeri Dokumentasi",
    path: "/galeri",
    desc: "Koleksi foto dan video kegiatan, panen, edukasi, dan lingkungan Alfilaha",
    type: "Halaman",
  },
  {
    title: "Pesan Tempat (Reservasi)",
    path: "/pesan-tempat",
    desc: "Formulir pendaftaran, reservasi paket wisata, dan pemesanan tempat",
    type: "Halaman",
  },
  {
    title: "Ekosistem Pertanian",
    path: "/koleksi-tanaman",
    desc: "Koleksi tanaman Alfilaha: sayur, buah, tanaman obat, dan edukasi pertanian",
    type: "Ekosistem",
  },
  {
    title: "Ekosistem Peternakan",
    path: "/peternakan",
    desc: "Koleksi hewan ternak Alfilaha: kambing, domba, sapi, unggas, dan edukasi peternakan",
    type: "Ekosistem",
  },
  {
    title: "Ekosistem Pendidikan",
    path: "/kelas",
    desc: "Daftar kelas dan program pendidikan santri Alfilaha",
    type: "Ekosistem",
  },
  {
    title: "Cek Tanaman",
    path: "/cek-tanaman",
    desc: "Informasi detail perkembangan tanaman, panen, dan edukasi botani",
    type: "Layanan",
  },
  {
    title: "Blog & Artikel",
    path: "/blog_grid",
    desc: "Artikel, berita, dan tulisan terbaru seputar kegiatan Alfilaha",
    type: "Halaman",
  },
  {
    title: "Kontak Kami",
    path: "/contact",
    desc: "Hubungi tim Alfilaha, lokasi peta, dan formulir pesan",
    type: "Halaman",
  },
  {
    title: "Donasi Lingkungan",
    path: "/donasi",
    desc: "Berpartisipasi dalam program donasi lingkungan dan kemanusiaan",
    type: "Halaman",
  },
];

// Bersihkan HTML menjadi teks satu baris
const plain = (value) =>
  String(value ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const normalize = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

// Cocokkan seluruh kata kunci; kalau multi-kata, semua kata harus muncul
const matchesQuery = (haystack, query) => {
  const h = normalize(haystack);
  const q = normalize(query);
  if (!q) return true;
  if (h.includes(q)) return true;
  const tokens = q.split(" ").filter((t) => t.length >= 3);
  return tokens.length > 1 && tokens.every((t) => h.includes(t));
};

const formatDate = (date) => {
  if (!date || !String(date).includes("-") || String(date).split("-")[0].length !== 4)
    return date;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return `${d.getDate()} ${["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][d.getMonth()]} ${d.getFullYear()}`;
};

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [blogs, setBlogs] = useState([]);
  const [tanaman, setTanaman] = useState([]);
  const [ternak, setTernak] = useState([]);
  const [kelas, setKelas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchJSON = async (path) => {
      try {
        const res = await fetch(`${API}${path}`);
        if (!res.ok) return [];
        const data = await res.json();
        return Array.isArray(data) ? data : [];
      } catch (err) {
        console.error("Gagal memuat data pencarian:", path, err);
        return [];
      }
    };

    const loadAll = async () => {
      setLoading(true);
      const [blogData, tanamanData, ternakData, kelasData] = await Promise.all([
        fetchJSON("/api/blogs"),
        fetchJSON("/api/tanaman"),
        fetchJSON("/api/ternak"),
        fetchJSON("/api/kelas"),
      ]);
      if (!active) return;
      setBlogs(blogData);
      setTanaman(tanamanData);
      setTernak(ternakData);
      setKelas(kelasData);
      setLoading(false);
    };

    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const filteredPages = STATIC_PAGES.filter((page) =>
    matchesQuery(`${page.title} ${page.desc} ${page.type}`, query),
  );

  const filteredBlogs = blogs.filter((blog) =>
    matchesQuery(`${blog.title || ""} ${plain(blog.excerpt)}`, query),
  );

  const filteredTanaman = tanaman.filter((item) =>
    matchesQuery(
      `${item.nama || ""} ${plain(item.deskripsi)} ${item.lokasi || item.nama_lokasi || ""}`,
      query,
    ),
  );

  const filteredTernak = ternak.filter((item) =>
    matchesQuery(
      `${item.nama_tampilan || item.nama || ""} ${plain(item.deskripsi || item.keterangan)} ${item.lokasi || ""}`,
      query,
    ),
  );

  const filteredKelas = kelas.filter((item) =>
    matchesQuery(
      `${item.nama || ""} ${plain(item.deskripsi)} ${item.wali_kelas || ""} ${item.tahun_ajaran || ""} ${item.nama_lokasi || ""}`,
      query,
    ),
  );

  const totalResults =
    filteredPages.length +
    filteredBlogs.length +
    filteredTanaman.length +
    filteredTernak.length +
    filteredKelas.length;

  const sectionTitle = (label, count) => (
    <h3 className="text-2xl font-bold text-ink mb-6 flex items-center gap-2">
      {label}{" "}
      <span className="bg-surface2 text-muted text-sm py-1 px-3 rounded-full">
        {count}
      </span>
    </h3>
  );

  return (
    <section className="page-top-spacing pb-28 min-h-[50vh] bg-surface">
      <div className="Container">
        <div className="mb-14 border-b border-line pb-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-ink font-AlbertSans">
              Hasil pencarian:{" "}
              <span className="text-PrimaryColor-0">"{query}"</span>
            </h2>
            <p className="text-muted mt-2">
              Ditemukan {totalResults} hasil yang relevan di seluruh halaman.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-PrimaryColor-0"></div>
          </div>
        ) : (
          <>
            {totalResults > 0 ? (
              <div className="space-y-12">
                {/* Static Pages Results */}
                {filteredPages.length > 0 && (
                  <div>
                    {sectionTitle("Halaman & Layanan", filteredPages.length)}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredPages.map((page, index) => {
                        const content = (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: index * 0.05 }}
                            className="bg-card p-5 rounded-2xl border border-line shadow-sm hover:shadow-md hover:border-PrimaryColor-0 transition-all h-full"
                          >
                            <div className="flex justify-between items-start gap-3 mb-2">
                              <h4 className="font-bold text-lg text-HeadingColor-0 group-hover:text-PrimaryColor-0 transition-colors">
                                {page.title}
                              </h4>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-green-600 bg-green-50 px-2 py-1 rounded-md whitespace-nowrap">
                                {page.type}
                              </span>
                            </div>
                            <p className="text-sm text-TextColor-0 line-clamp-2">
                              {page.desc}
                            </p>
                          </motion.div>
                        );

                        return page.external ? (
                          <a
                            key={index}
                            href={page.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block group"
                          >
                            {content}
                          </a>
                        ) : (
                          <Link key={index} to={page.path} className="block group">
                            {content}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tanaman Results */}
                {filteredTanaman.length > 0 && (
                  <div>
                    {sectionTitle("Tanaman (Ekosistem Pertanian)", filteredTanaman.length)}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredTanaman.map((item) => (
                        <Link
                          key={item.id}
                          to={`/tanaman/${item.id}`}
                          className="group bg-card rounded-2xl border border-line p-4 shadow-sm hover:shadow-md hover:border-PrimaryColor-0 transition-all flex gap-4"
                        >
                          {item.gambar && (
                            <img
                              src={`${API}/uploads/${item.gambar}`}
                              alt={item.nama || "Tanaman"}
                              loading="lazy"
                              decoding="async"
                              className="w-16 h-16 rounded-xl object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <h4 className="font-bold text-ink group-hover:text-PrimaryColor-0 transition-colors truncate">
                              {item.nama || "Tanaman"}
                            </h4>
                            <p className="text-sm text-muted line-clamp-2">
                              {plain(item.deskripsi) || "Lihat detail tanaman"}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ternak Results */}
                {filteredTernak.length > 0 && (
                  <div>
                    {sectionTitle("Ternak (Ekosistem Peternakan)", filteredTernak.length)}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredTernak.map((item) => (
                        <Link
                          key={item.id}
                          to={`/peternakan/${item.id}`}
                          className="group bg-card rounded-2xl border border-line p-4 shadow-sm hover:shadow-md hover:border-PrimaryColor-0 transition-all flex gap-4"
                        >
                          {item.foto && (
                            <img
                              src={`${API}/uploads/${item.foto}`}
                              alt={item.nama_tampilan || item.nama || "Ternak"}
                              loading="lazy"
                              decoding="async"
                              className="w-16 h-16 rounded-xl object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <h4 className="font-bold text-ink group-hover:text-PrimaryColor-0 transition-colors truncate">
                              {item.nama_tampilan || item.nama || "Ternak"}
                            </h4>
                            <p className="text-sm text-muted line-clamp-2">
                              {plain(item.deskripsi || item.keterangan) ||
                                "Lihat detail ternak"}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Kelas Results */}
                {filteredKelas.length > 0 && (
                  <div>
                    {sectionTitle("Kelas (Ekosistem Pendidikan)", filteredKelas.length)}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredKelas.map((item) => (
                        <Link
                          key={item.id}
                          to={`/kelas/${item.id}`}
                          className="group bg-card rounded-2xl border border-line p-4 shadow-sm hover:shadow-md hover:border-PrimaryColor-0 transition-all flex gap-4"
                        >
                          {item.foto && (
                            <img
                              src={`${API}/uploads/${item.foto}`}
                              alt={item.nama || "Kelas"}
                              loading="lazy"
                              decoding="async"
                              className="w-16 h-16 rounded-xl object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <h4 className="font-bold text-ink group-hover:text-PrimaryColor-0 transition-colors truncate">
                              {item.nama || "Kelas"}
                            </h4>
                            <p className="text-sm text-muted line-clamp-2">
                              {plain(item.deskripsi) || "Lihat detail kelas"}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Blog Results */}
                {filteredBlogs.length > 0 && (
                  <div>
                    {sectionTitle("Artikel Blog", filteredBlogs.length)}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                      {filteredBlogs.map((item, index) => (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: index * 0.1 }}
                          key={item.id}
                        >
                          <BlogCard
                            blogThumb={
                              item.image
                                ? `${API}/uploads/${item.image}`
                                : "/images/blog-new-1.jpg"
                            }
                            thumbContent={formatDate(item.date)}
                            blogUrl={`/blog_details/${item.id}`}
                            blogTitle={item.title}
                            blogDesc={item.excerpt}
                            btnContent={"Baca Selengkapnya"}
                            btnIcon={<FaArrowRightLong />}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-24 bg-surface2 rounded-3xl border border-line shadow-sm flex flex-col items-center">
                <div className="w-24 h-24 bg-surface2 text-muted rounded-full flex items-center justify-center mb-6">
                  <IoSearch size={48} />
                </div>
                <h3 className="text-2xl font-bold text-ink mb-2">Tidak Ditemukan</h3>
                <p className="text-muted max-w-md mx-auto mb-8 text-[15px] sm:text-base leading-[1.8] px-1 sm:px-2">
                  Maaf, kami tidak dapat menemukan halaman, tanaman, ternak, kelas,
                  atau artikel yang cocok dengan kata kunci{" "}
                  <span className="font-bold">"{query}"</span>. Silakan coba dengan
                  kata kunci lain.
                </p>
                <Link to="/" className="primary-btn">
                  Kembali ke Beranda
                  <FaArrowRightLong size={"20"} />
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Search;
