// Logika identitas MLSchat (Tahap 1 — bagian yang TIDAK butuh riset kripto).
//
// Yang SUDAH final di sini:
//   - Identitas = bilangan acak dari pengacak aman bawaan browser
//     (crypto.getRandomValues). Ini sesuai keputusan terkunci: identitas acak,
//     BUKAN diturunkan dari frasa.
//   - Frasa dipilih acak dari daftar kata baku BIP39 (pustaka @scure/bip39).
//
// Yang MASIH DITUNDA (menunggu riset — lihat CLAUDE.md):
//   - Jumlah kata frasa (sekarang 6) — bisa berubah setelah verifikasi kekuatan.
//   - Cara frasa mengunci "peti" & pengiriman peti terenkripsi ke server.
//   - Penyimpanan lokal ini masih apa adanya; nanti diamankan oleh peti.

import { wordlist } from "@scure/bip39/wordlists/english.js";

const STORAGE_KEY = "mlschat.identity.v0";

// Jumlah kata frasa — DIPUTUSKAN BEYE 25 Juli 2026 setelah hitungan diverifikasi.
// Daftar kata BIP39 berisi 2048 kata = 11 bit per kata, jadi 8 kata = 88 bit.
// Alasan naik dari 6 (66 bit): peti tersimpan di server, jadi bisa digempur
// luring selamanya, sementara ongkos menggempur selalu turun tiap tahun.
export const JUMLAH_KATA_FRASA = 8;

export type Identitas = {
  nickname: string;
  seedHex: string; // identitas acak (32 byte), disandikan heksadesimal — RAHASIA
  kodePublik: string; // pengenal yang BOLEH dibagikan, supaya teman bisa menyapa
  dibuatPada: string; // ISO timestamp
  petiTersimpan?: boolean; // true kalau identitas ini sudah dicadangkan ke peti pemulihan

  // Penunjuk baris peti di server (hasil turunan satu arah dari frasa).
  // BUKAN rahasia: nilai yang sama persis sudah tersimpan di server sebagai
  // kolom `id`, dan frasa TIDAK bisa dihitung mundur dari sini (Argon2id).
  // Gunanya: supaya frasa bisa diganti tanpa perlu tahu frasa LAMA — peti
  // lama bisa dicabut memakai penunjuk ini. Identitas yang dibuat sebelum
  // 29 Juli 2026 tidak punya ini, jadi frasa lamanya tidak bisa dicabut.
  petiId?: string;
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

/** Buat frasa pemulihan: beberapa kata acak dari daftar baku, dipisah "-". */
export function buatFrasa(jumlah: number = JUMLAH_KATA_FRASA): string {
  const kata: string[] = [];
  for (let i = 0; i < jumlah; i++) {
    kata.push(wordlist[randomIndex(wordlist.length)]);
  }
  return kata.join("-");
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
 * Tandai identitas ini sudah punya cadangan di peti pemulihan, lalu simpan.
 * `petiId` (penunjuk baris di server) ikut disimpan bila diketahui, supaya
 * frasa bisa diganti nanti tanpa perlu frasa lama.
 */
export function tandaiPetiTersimpan(
  id: Identitas,
  petiId?: string
): Identitas {
  const baru: Identitas = { ...id, petiTersimpan: true };
  if (petiId) baru.petiId = petiId;
  simpanIdentitas(baru);
  return baru;
}
