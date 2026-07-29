// MLSchat — berkas kunci: jaring pengaman untuk perangkat tanpa sidik jari.
//
// KAPAN INI DIPAKAI
// Hanya kalau perangkat tidak mendukung sidik jari / Face ID (HP lawas,
// iCloud Keychain dimatikan, browser tua). Pengguna dengan perangkat normal
// TIDAK PERNAH melihat pilihan ini — mereka cukup menempelkan jari.
//
// KENAPA TIDAK DIKUNCI PIN
// Sempat dipertimbangkan, lalu ditolak. PIN 6 angka cuma sekitar satu juta
// kemungkinan — bagi penyerang yang sudah memegang berkasnya, itu tertebak
// dalam hitungan menit. Yang didapat pengguna cuma rasa aman palsu plus satu
// hal lagi untuk dilupakan. Lebih jujur: katakan terus terang bahwa berkas
// ini SETARA KUNCI RUMAH — siapa pun yang membukanya menjadi kamu — lalu
// sarankan menyimpannya di tempat pribadi (Google Drive, iCloud, Files).
//
// Tingkat kepercayaannya sama saja dengan sidik jari, yang juga menitipkan
// jalan pulang ke akun Apple/Google pengguna. Bedanya cuma: yang ini
// terlihat oleh pengguna, jadi harus dijelaskan.

import type { Identitas } from "./identity";

const PENANDA = "mlschat-kunci-v1";

type IsiBerkas = {
  _penanda: typeof PENANDA;
  _peringatan: string;
  _dibuat: string;
  identitas: Identitas;
};

/** Nama berkas yang ramah dilihat di daftar unduhan. */
function namaBerkas(id: Identitas): string {
  const bersih = (id.nickname || "identitas")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `MLSchat-kunci-${bersih || "identitas"}-${id.kodePublik}.json`;
}

/** Simpan identitas sebagai berkas yang diunduh pengguna. */
export function unduhBerkasKunci(id: Identitas): void {
  const isi: IsiBerkas = {
    _penanda: PENANDA,
    _peringatan:
      "Berkas ini adalah kunci identitas MLSchat kamu. Siapa pun yang " +
      "membukanya bisa memakai identitasmu dan membaca obrolanmu. Simpan " +
      "di tempat pribadi, jangan dikirim ke grup atau orang lain.",
    _dibuat: new Date().toISOString(),
    identitas: id,
  };

  const blob = new Blob([JSON.stringify(isi, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const tautan = document.createElement("a");
  tautan.href = url;
  tautan.download = namaBerkas(id);
  tautan.click();
  URL.revokeObjectURL(url);
}

/**
 * Baca berkas kunci yang dipilih pengguna.
 * Melempar galat berbahasa awam kalau berkasnya bukan berkas MLSchat.
 */
export async function bacaBerkasKunci(berkas: File): Promise<Identitas> {
  let teks: string;
  try {
    teks = await berkas.text();
  } catch {
    throw new Error("Berkasnya tidak bisa dibaca. Coba pilih ulang.");
  }

  let data: unknown;
  try {
    data = JSON.parse(teks);
  } catch {
    throw new Error(
      "Ini sepertinya bukan berkas kunci MLSchat. Cari berkas yang namanya diawali “MLSchat-kunci”."
    );
  }

  const o = data as Partial<IsiBerkas>;
  if (o?._penanda !== PENANDA || !o.identitas) {
    throw new Error(
      "Ini sepertinya bukan berkas kunci MLSchat. Cari berkas yang namanya diawali “MLSchat-kunci”."
    );
  }

  const id = o.identitas;
  if (!id.seedHex || !id.kodePublik) {
    throw new Error(
      "Berkas kuncinya tidak lengkap — ada bagian yang hilang atau rusak."
    );
  }
  return id;
}
