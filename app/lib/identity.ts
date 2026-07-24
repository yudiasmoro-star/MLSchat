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

// PROVISIONAL — jumlah kata frasa. Menunggu verifikasi kekuatan sebelum final.
export const JUMLAH_KATA_FRASA = 6;

export type Identitas = {
  nickname: string;
  seedHex: string; // identitas acak (32 byte), disandikan heksadesimal
  dibuatPada: string; // ISO timestamp
};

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

export function simpanIdentitas(id: Identitas): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(id));
}

export function ambilIdentitas(): Identitas | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Identitas) : null;
  } catch {
    return null;
  }
}

export function hapusIdentitas(): void {
  localStorage.removeItem(STORAGE_KEY);
}
