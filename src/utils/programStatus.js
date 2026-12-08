// Satu sumber aturan status program: publik, dashboard, dan backend memakai
// aturan yang sama — program terbuka hanya jika aktif DAN batas akhir belum
// lewat. Backend memakai `batas_akhir >= CURDATE()` pada endpoint pendaftaran.
export const getStatusProgram = (program) => {
  const aktif = program?.status === "aktif";
  const batas = program?.batas_akhir
    ? new Date(program.batas_akhir)
    : null;
  const batasValid = Boolean(batas && !Number.isNaN(batas.getTime()));

  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  const batasLewat = Boolean(batasValid && batas < hariIni);
  const terbuka = aktif && batasValid && !batasLewat;

  let label = "Non-Aktif";
  if (aktif) {
    if (batasLewat) label = "Ditutup (batas lewat)";
    else if (!batasValid) label = "Ditutup (batas tidak valid)";
    else label = "Aktif";
  }

  return { aktif, batasLewat, batasValid, terbuka, label };
};

export const isProgramOpen = (program) => getStatusProgram(program).terbuka;

export const isProgramClosed = (program) => !isProgramOpen(program);

export const isBatasAkhirLewat = (program) =>
  getStatusProgram(program).batasLewat;
