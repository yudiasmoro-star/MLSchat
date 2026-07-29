// Uji lapisan kripto peti pemulihan MLSchat — TANPA perangkat & TANPA Supabase.
//
// Yang diuji di sini: turunan HKDF dari rahasia sidik jari, dan kuncian
// AES-256-GCM-nya. Bagian sidik jarinya sendiri (WebAuthn/PRF) TIDAK bisa
// diuji di Node — butuh perangkat asli dengan Face ID/Touch ID. Itu harus
// dibuktikan langsung di HP; lihat CLAUDE.md.
//
// CATATAN: logika turunan di bawah sengaja disalin dari app/lib/peti.ts,
// BUKAN diimpor langsung — peti.ts mengimpor "./supabase" tanpa akhiran
// berkas (gaya lazim di seluruh app/), yang cocok untuk bundler Next.js
// tapi ditolak oleh Node kalau dijalankan langsung. Kalau label HKDF di
// peti.ts berubah, salinan di sini ikut perlu diperbarui.
//
// Jalankan dari folder proyek:  node --experimental-strip-types uji/peti.mts
import { buf, keBase64, dariBase64, bytesKeHex } from "../app/lib/kripto.ts";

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

async function turunanPeti(rahasia: Uint8Array) {
  if (rahasia.length < 32) throw new Error("Rahasia pembuka peti terlalu pendek.");
  const [idBytes, kunciBytes] = await Promise.all([
    hkdfPecah(rahasia, "mlschat/peti/id", 32),
    hkdfPecah(rahasia, "mlschat/peti/kunci", 32),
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
  const terkunci = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: buf(nonce) },
    kunci,
    buf(new TextEncoder().encode(teks))
  );
  return { nonce: keBase64(nonce), data: keBase64(new Uint8Array(terkunci)) };
}

async function bukaIsi(
  kunci: CryptoKey,
  bungkus: { nonce: string; data: string }
) {
  const terbuka = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: buf(dariBase64(bungkus.nonce)) },
    kunci,
    buf(dariBase64(bungkus.data))
  );
  return new TextDecoder().decode(terbuka);
}

// Dua "hasil sidik jari" yang berbeda. Di dunia nyata angka ini datang dari
// PRF milik passkey; di sini cukup 32 byte acak, karena sifat yang diuji
// sama saja.
const rahasiaA = crypto.getRandomValues(new Uint8Array(32));
const rahasiaB = crypto.getRandomValues(new Uint8Array(32));

// Beda SATU bit saja dari A — untuk memastikan turunannya benar-benar
// berubah total, bukan mirip-mirip.
const rahasiaAmiring = new Uint8Array(rahasiaA);
rahasiaAmiring[31] ^= 0x01;

let lulus = 0;
let gagal = 0;
function periksa(nomor: number, judul: string, ok: boolean) {
  if (ok) lulus++;
  else gagal++;
  console.log(`${nomor}. ${judul}: ${ok ? "✓" : "GAGAL ✗"}`);
}

const t0 = Date.now();
const a1 = await turunanPeti(rahasiaA);
const msTurunan = Date.now() - t0;

const a2 = await turunanPeti(rahasiaA);
periksa(1, "rahasia sama -> id pencarian sama", a1.id === a2.id);

const b1 = await turunanPeti(rahasiaB);
periksa(2, "rahasia beda -> id pencarian beda", a1.id !== b1.id);

const miring = await turunanPeti(rahasiaAmiring);
periksa(3, "beda 1 bit -> id berubah total", a1.id !== miring.id);

const identitasAsli = JSON.stringify({
  nickname: "Beye",
  seedHex: "aa".repeat(32),
  kodePublik: "BGK7HJJY",
  dibuatPada: new Date().toISOString(),
});

const bungkus = await kunciIsi(a1.kunci, identitasAsli);
periksa(
  4,
  "sandi tidak memuat teks asli",
  !bungkus.data.includes("BGK7HJJY") && !bungkus.data.includes("Beye")
);

const dibuka = await bukaIsi(a2.kunci, bungkus);
periksa(5, "dibuka ulang dengan rahasia sama -> identitas utuh", dibuka === identitasAsli);

let ditolakRahasiaLain = false;
try {
  await bukaIsi(b1.kunci, bungkus);
} catch {
  ditolakRahasiaLain = true;
}
periksa(6, "dibuka pakai rahasia lain -> ditolak", ditolakRahasiaLain);

let ditolakRusak = false;
try {
  await bukaIsi(a1.kunci, {
    ...bungkus,
    data: bungkus.data.slice(0, -4) + "AAAA",
  });
} catch {
  ditolakRusak = true;
}
periksa(7, "data yang diutak-atik -> ditolak", ditolakRusak);

let ditolakPendek = false;
try {
  await turunanPeti(new Uint8Array(16));
} catch {
  ditolakPendek = true;
}
periksa(8, "rahasia terlalu pendek -> ditolak", ditolakPendek);

console.log(`\nwaktu turunan: ${msTurunan}ms (dulu ±400ms karena Argon2id)`);
console.log(`hasil: ${lulus} lulus, ${gagal} gagal`);
if (gagal > 0) process.exit(1);
