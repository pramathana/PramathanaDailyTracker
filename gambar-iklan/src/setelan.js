// Semua angka yang menentukan tampilan gambar. Satuan adegan: lebar layar HP = 0,72.
export const SETELAN = {
  kamera: { fov: 26, jarak: 6.6, tunduk: 7, garisAir: 1085 / 1920, geser: 0.06 },
  hp: { x: -0.17, z: 0, tampak: 0.985, putar: 13, rebah: -3 },
  batu: { x: 0.143, z: 0.47, tenggelam: 0.035 },
  kartuTren: { x: 0.49, y: 0.88, z: 0.14, lebar: 0.56, putar: -12, miring: 3 },
  kartuAir: { x: 0.553, y: 0.44, z: 0.26, lebar: 0.405, putar: -14, miring: -3 },
  air: { warna: "#7ba6b7", kasar: 0.11, riak: 0.0065 },
  cahaya: { langit: 0.95, redup: 0.55, utama: 5, tepi: 5, kabut: "#d3e0e6" },
};

/** Ukuran gambar. Setelan di sini menimpa SETELAN; skala bendanya sama, hanya bingkai dan ruang tulisannya berbeda. */
export const FORMAT = {
  "9x16": { rasio: 16 / 9, ubah: {} },
  "4x5": { rasio: 5 / 4, ubah: { kamera: { fov: 18.45, tunduk: 4.7, garisAir: 985 / 1350 } } },
};
