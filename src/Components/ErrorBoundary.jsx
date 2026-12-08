import React from "react";

/**
 * Menangkap error render runtime supaya halaman tidak menjadi putih kosong.
 * Tombol pemulihan melakukan reload; service worker/cache lama dibersihkan
 * lebih awal oleh script di index.html saat mode dev.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Aplikasi mengalami error render:", error, info);
  }

  handleReset = (hapusDraft) => {
    if (hapusDraft) localStorage.removeItem("pendaftaran_draft");
    window.location.reload();
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="min-h-screen flex items-center justify-center bg-surface2 px-4 py-10 font-sans">
        <div className="w-full max-w-md bg-card rounded-[24px] border border-line shadow-sm p-8 text-center">
          <h1 className="text-xl font-extrabold text-ink mb-2">
            Halaman tidak dapat ditampilkan
          </h1>
          <p className="text-sm text-muted mb-6">
            Terjadi kesalahan saat memuat aplikasi. Muat ulang halaman untuk
            mencoba lagi. Jika masih berlanjut, hapus draft pendaftaran yang
            tersimpan di browser ini.
          </p>
          <button
            type="button"
            onClick={() => this.handleReset(false)}
            className="w-full min-h-[48px] rounded-[14px] bg-[#16804B] hover:bg-[#14532D] text-white font-bold transition-colors"
          >
            Muat Ulang Halaman
          </button>
          <button
            type="button"
            onClick={() => this.handleReset(true)}
            className="w-full min-h-[48px] mt-3 rounded-[14px] border-2 border-line text-muted font-bold hover:border-[#16804B] hover:text-[#16804B] transition-colors"
          >
            Hapus Draft & Muat Ulang
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
