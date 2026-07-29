// Uji lapisan kripto peti pemulihan MLSchat — TANPA menyambung ke Supabase
// (fungsi simpan/ambil di app/lib/peti.ts butuh server Next.js jalan lewat
// /api/konfigurasi; yang diuji di sini murni turunan Argon2id+HKDF dan
// kuncian AES-256-GCM-nya).
//
// CATATAN: logika turunan di bawah sengaja disalin dari app/lib/peti.ts,
// BUKAN diimpor langsung — peti.ts mengimpor "./supabase" tanpa akhiran
// berkas (gaya lazim di seluruh app/), yang cocok untuk bundler Next.js
// tapi ditolak oleh Node kalau dijalankan langsung. Kalau parameter Argon2id
// di peti.ts berubah, salinan di sini ikut perlu diperbarui.
//
// Jalankan dari folder proyek:  node --experimental-strip-types uji/peti.mts
import { argon2idAsync } from "@noble/hashes/argon2.js";
import { buf, keBase64, dariBase64, bytesKeHex } from "../app/lib/kripto.ts";

const GARAM_TETAP = new TextEncoder().encode("mlschat/peti/garam-tetap/v1");
const PARAM_ARGON2 = { t: 2, m: 19 * 1024, p: 1, dkLen: 32 } as const;

async function hkdfPecah(ikm: Uint8Array, info: string, panjangByte: number) {
  const bahan = await crypto.subtle.importKey("raw", buf(ikm), "HKDF", false, [
    "deriveBits",
  ]);
  const bit = await crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(0),
      info: buf(new TextEncoder().encode(info)),
    },
    bahan,
    panjangByte * 8
  );
  return new Uint8Array(bit);
}

async function turunanPeti(frasa: string) {
  const bersih = new TextEncoder().encode(
    frasa.trim().toLowerCase().replace(/\s+/g, "-")
  );
  const utama = await argon2idAsync(bersih, GARAM_TETAP, PARAM_ARGON2);
  const [idBytes, kunciBytes] = await Promise.all([
    hkdfPecah(utama, "mlschat/peti/id", 32),
    hkdfPecah(utama, "mlschat/peti/kunci", 32),
  ]);
  const kunci = await crypto.subtle.importKey(
    "raw",
    buf(kunciBytes),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"]
  );
  return { id: bytesKeHex(idBytes), kunci };
}

async function kunciIsi(kunci: CryptoKey, teks: string) {
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const isi = new TextEncoder().encode(teks);
  const terkunci = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: buf(nonce) },
    kunci,
    buf(isi)
  );
  return { nonce: keBase64(nonce), data: keBase64(new Uint8Array(terkunci)) };
}

async function bukaIsi(kunci: CryptoKey, bungkus: { nonce: string; data: string }) {
  const terbuka = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: buf(dariBase64(bungkus.nonce)) },
    kunci,
    buf(dariBase64(bungkus.data))
  );
  return new TextDecoder().decode(terbuka);
}

const frasaBeye = "pagi-lumbung-kerikil-oval-tenda-jauh-mentari-ombak";
const frasaLain = "malam-sungai-kerikil-oval-tenda-jauh-mentari-ombak"; // beda 1 kata

console.log("(perlu beberapa detik — Argon2id memang sengaja lambat)");

const t0 = Date.now();
const a1 = await turunanPeti(frasaBeye);
console.log(`1. waktu turunan Argon2id: ${Date.now() - t0}ms`);

const a2 = await turunanPeti(frasaBeye);
console.log(
  "2. frasa sama -> id pencarian sama?",
  a1.id === a2.id ? "ya ✓" : "TIDAK — BAHAYA"
);

const b1 = await turunanPeti(frasaLain);
console.log(
  "3. frasa beda 1 kata -> id pencarian beda?",
  a1.id !== b1.id ? "ya ✓" : "TIDAK — BAHAYA"
);

const identitasAsli = JSON.stringify({
  nickname: "Beye",
  seedHex: "aa".repeat(32),
  kodePublik: "Z6PSMKGC",
  dibuatPada: new Date().toISOString(),
});

const bungkus = await kunciIsi(a1.kunci, identitasAsli);
console.log(
  "4. sandi memuat teks asli?",
  bungkus.data.includes("Z6PSMKGC") || bungkus.data.includes("Beye")
    ? "YA (BAHAYA!)"
    : "tidak ✓"
);

const dibuka = await bukaIsi(a2.kunci, bungkus);
console.log(
  "5. dibuka ulang dari frasa yang sama -> identitas balik utuh?",
  dibuka === identitasAsli ? "ya ✓" : "TIDAK — GAGAL"
);

try {
  await bukaIsi(b1.kunci, bungkus);
  console.log("6. dibuka pakai frasa lain: LOLOS — GAGAL TOTAL");
} catch {
  console.log("6. dibuka pakai frasa lain: ditolak ✓");
}

const bungkusTerusak = { ...bungkus, data: bungkus.data.slice(0, -4) + "AAAA" };
try {
  await bukaIsi(a1.kunci, bungkusTerusak);
  console.log("7. data yang diutak-atik: LOLOS — GAGAL TOTAL");
} catch {
  console.log("7. data yang diutak-atik: ditolak ✓");
}
