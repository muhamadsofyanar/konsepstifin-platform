const art = new Map(
  Object.entries({
    tesPersonal: "dokumentasi/pendampingan-peserta",
    tesPasangan: "kelas/pasangan",
    paketKeluarga: "dokumentasi/tes-keluarga",
    paketKeluargaPlus: "kelas/keluarga",
    sekolahKomunitas: "dokumentasi/kegiatan-kelompok",
    previewPromotor: "hero-promotor-v2",
    wsl1: "dokumentasi/workshop-edukasi",
    wsl2: "dokumentasi/jejaring-promotor",
    wst: "hero-promotor-v3",
    idDanAlat: "dokumentasi/pemindaian-sidik-jari",
    paketPromotor: "hero-home-v3",
    "akses-v012-01": "kelas/basic",
    "akses-v012-02": "kelas/personal",
    "akses-v012-03": "kelas/parenting",
    "akses-v012-04": "kelas/couple",
    "akses-v012-05": "kelas/business",
    "persiapan-wsl-1": "kelas/wsl",
  }),
);

export function catalogArt(key: unknown, cover: unknown) {
  const pg =
    typeof cover === "string"
      ? cover.match(/^\/pg19\/(9PG|[STIF][ie]|In)\.webp$/)?.[1]
      : undefined;
  const match = String(key).match(
    /^edukasi-v012-(?:fundamental|personal|parenting|couple|business|career|promotor)-(\d{2})$/,
  );
  const n = Number(match?.[1]);
  const file = pg
    ? "kelas/" + pg
    : n >= 1 && n <= 40
      ? "kelas/" + n
      : art.get(String(key));
  return file ? { src: "/images/" + file + ".webp", code: pg } : undefined;
}
