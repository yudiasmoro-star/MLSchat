// Logika identitas MLSchat.
//
// Identitas = 32 byte acak dari pengacak aman bawaan browser
// (crypto.getRandomValues). Ini keputusan terkunci sejak awal: identitas
// dibuat acak di perangkat, BUKAN diturunkan dari sesuatu yang diingat
// pengguna — supaya cara memulihkannya bisa diganti kapan saja tanpa
// mengganti identitasnya.
//
// Keputusan itu terbukti berharga pada 30 Juli 2026: cara pemulihan
// berubah total dari "frasa 8 kata" ke "sidik jari", dan identitas siapa
// pun tidak perlu dibuat ulang.
//
// Semua yang berhubungan dengan frasa 8 kata (buatFrasa, wordlist BIP39,
// JUMLAH_KATA_FRASA) DIHAPUS 30 Juli 2026 atas keputusan Beye. Jangan
// dihidupkan lagi tanpa alasan baru — beban menghafal/menulis 8 kata
// terbukti terlalu berat untuk pengguna awam, dan Beye sendiri kehilangan
// identitasnya karenanya.

const STORAGE_KEY = "mlschat.identity.v0";

export type Identitas = {
  nickname: string;
  seedHex: string; // identitas acak (32 byte), disandikan heksadesimal — RAHASIA
  kodePublik: string; // pengenal yang BOLEH dibagikan, supaya teman bisa menyapa
  dibuatPada: string; // ISO timestamp
  petiTersimpan?: boolean; // true kalau identitas ini sudah dicadangkan ke peti pemulihan

  // Penunjuk baris peti di server (hasil turunan satu arah dari kunci peti).
  // BUKAN rahasia: nilai yang sama persis sudah tersimpan di server sebagai
  // kolom `id`, dan kuncinya TIDAK bisa dihitung mundur dari sini (HKDF).
  // Gunanya: mencabut peti lama saat cara pemulihannya diganti.
  petiId?: string;

  // Cara pemulihan yang aktif untuk identitas ini.
  //   "sidikJari" — peti dibuka oleh passkey (lihat passkey.ts)
  //   "berkas"    — pengguna menyimpan berkas kunci sendiri
  // Kosong = belum punya cadangan sama sekali. Halaman rumah HARUS
  // mengatakannya apa adanya, bukan berlagak aman.
  caraPulih?: "sidikJari" | "berkas";
};

// Huruf & angka yang tidak mudah tertukar saat dibacakan atau disalin
// (tanpa 0/O dan 1/I/L) — kode ini kadang perlu diketik ulang oleh teman.
const ABJAD_KODE = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const PANJANG_KODE = 8;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// Ambil satu bilangan acak seragam 0..(max-1) tanpa bias, dari pengacak aman.
function randomIndex(max: number): number {
  // Buang nilai di "sisa" supaya distribusinya tetap merata (rejection sampling).
  const batas = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  let n: number;
  do {
    crypto.getRandomValues(buf);
    n = buf[0];
  } while (n >= batas);
  return n % max;
}

/** Buat identitas acak 32 byte (256 bit) dari pengacak aman browser. */
export function buatSeedIdentitas(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

/**
 * Kode publik: pengenal singkat yang boleh dibagikan ke teman.
 * Sengaja TIDAK diambil dari seedHex — seed itu rahasia dan tidak boleh
 * bocor sepotong pun. Kode ini diacak sendiri.
 */
export function buatKodePublik(): string {
  let kode = "";
  for (let i = 0; i < PANJANG_KODE; i++) {
    kode += ABJAD_KODE[randomIndex(ABJAD_KODE.length)];
  }
  return kode;
}

export function simpanIdentitas(id: Identitas): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(id));
}

export function ambilIdentitas(): Identitas | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const id = JSON.parse(raw) as Identitas;

    // Identitas yang dibuat sebelum Tahap 2 belum punya kode publik.
    // Dibuatkan sekarang supaya pemakai lama tidak perlu daftar ulang.
    if (!id.kodePublik) {
      id.kodePublik = buatKodePublik();
      simpanIdentitas(id);
    }
    return id;
  } catch {
    return null;
  }
}

export function hapusIdentitas(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Tandai identitas ini sudah punya cadangan, lalu simpan.
 * `petiId` (penunjuk baris di server) ikut disimpan bila diketahui, supaya
 * peti lama bisa dicabut kalau cara pemulihannya diganti nanti.
 */
export function tandaiPetiTersimpan(
  id: Identitas,
  petiId?: string,
  caraPulih: "sidikJari" | "berkas" = "sidikJari"
): Identitas {
  const baru: Identitas = { ...id, petiTersimpan: true, caraPulih };
  if (petiId) baru.petiId = petiId;
  simpanIdentitas(baru);
  return baru;
}
