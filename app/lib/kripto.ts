// ============================================================
// MLSchat — lapisan penguncian pesan (Tahap 2, bagian B)
//
// PARAMETER DI BERKAS INI TERVERIFIKASI 25 Juli 2026 dari dokumen resminya
// (diunduh dan dibaca langsung, bukan dari ingatan):
//
//   - RFC 9420 (MLS) menyebut cipher suite WAJIB untuk MLS 1.0:
//     MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519.
//     Karena Tahap 4 nanti memakai MLS, Tahap 2 sengaja memakai susunan
//     yang SAMA supaya tidak perlu dibongkar ulang:
//        X25519  -> tukar kunci
//        HKDF-SHA256 -> menurunkan kunci
//        AES-128-GCM -> mengunci isi
//   - RFC 9180 (HPKE) registry: KEM 0x0020 = DHKEM(X25519, HKDF-SHA256),
//     Recommended = yes. AEAD 0x0001 = AES-128-GCM (kunci 16 byte,
//     nonce 12 byte, tag 16 byte).
//
// Kenapa X25519 lewat pustaka @noble, bukan bawaan browser?
// Bawaan browser baru ada di Chrome 133+/Safari 17+ — HP yang lebih tua akan
// gagal total. Pustaka ini jalan di mana saja dan menangani kunci mentah
// 32 byte dengan lurus. AES-GCM & HKDF tetap memakai bawaan browser
// (WebCrypto), yang sudah didukung sangat luas.
//
// KELEMAHAN YANG HARUS DIKATAKAN APA ADANYA:
// Susunan ini TIDAK punya "double ratchet" seperti Signal. Artinya: kalau
// kunci identitas seseorang bocor, pesan-pesan lamanya ikut bisa dibuka.
// Ini pilihan sadar supaya sebidang dengan MLS di Tahap 4.
// ============================================================

import { x25519 } from "@noble/curves/ed25519.js";

const INFO_KUNCI_ISI = "mlschat/pesan/v1";
const PANJANG_KUNCI = 16; // AES-128-GCM — 16 byte, sesuai RFC 9180 AEAD 0x0001
const PANJANG_NONCE = 12; // 12 byte, sesuai RFC 9180

// ---------- alat bantu penyandian ----------
// (diekspor supaya bisa dipakai ulang oleh app/lib/peti.ts — sandinya sama,
// cuma pemakainya beda)

export function keBase64(b: Uint8Array): string {
  let s = "";
  for (const byte of b) s += String.fromCharCode(byte);
  return btoa(s);
}

export function dariBase64(t: string): Uint8Array {
  const s = atob(t);
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return b;
}

export function hexKeBytes(hex: string): Uint8Array {
  const b = new Uint8Array(hex.length / 2);
  for (let i = 0; i < b.length; i++) {
    b[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return b;
}

export function bytesKeHex(b: Uint8Array): string {
  return Array.from(b)
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}

/** Salin ke ArrayBuffer murni — WebCrypto menolak Uint8Array bertipe longgar. */
export function buf(b: Uint8Array): ArrayBuffer {
  return b.slice().buffer as ArrayBuffer;
}

// ---------- kunci identitas ----------

/**
 * Kunci obrolan diturunkan dari seed identitas yang sudah ada.
 * Jadi seed = satu-satunya rahasia yang perlu dicadangkan; kunci obrolan
 * selalu bisa dihitung ulang dari situ di perangkat mana pun.
 */
export function kunciRahasiaDariSeed(seedHex: string): Uint8Array {
  // x25519 memakai kunci rahasia 32 byte; seed kita memang 32 byte.
  return hexKeBytes(seedHex).slice(0, 32);
}

export function kunciPublikDariSeed(seedHex: string): string {
  return bytesKeHex(x25519.getPublicKey(kunciRahasiaDariSeed(seedHex)));
}

// ---------- mengunci & membuka ----------

async function turunkanKunciAES(
  rahasiaBersama: Uint8Array,
  konteks: Uint8Array
): Promise<CryptoKey> {
  const bahan = await crypto.subtle.importKey(
    "raw",
    buf(rahasiaBersama),
    "HKDF",
    false,
    ["deriveBits"]
  );

  const bit = await crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(0),
      info: buf(konteks),
    },
    bahan,
    PANJANG_KUNCI * 8
  );

  return crypto.subtle.importKey("raw", bit, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

/**
 * Konteks penurunan kunci mengikat kunci ephemeral + kunci penerima,
 * seperti yang dilakukan HPKE. Tanpa pengikatan ini, kunci hasil turunan
 * bisa dipakai ulang di percakapan lain.
 */
function konteksKunci(ephPub: Uint8Array, tujuanPub: Uint8Array): Uint8Array {
  const label = new TextEncoder().encode(INFO_KUNCI_ISI);
  const gabung = new Uint8Array(label.length + ephPub.length + tujuanPub.length);
  gabung.set(label, 0);
  gabung.set(ephPub, label.length);
  gabung.set(tujuanPub, label.length + ephPub.length);
  return gabung;
}

/** Satu bungkusan untuk satu penerima. */
type Amplop = {
  /** kunci publik penerima, supaya penerima tahu amplop mana miliknya */
  u: string;
  /** kunci publik sekali-pakai milik pengirim */
  e: string;
  n: string; // nonce
  c: string; // isi terkunci
};

export type PesanTerkunci = {
  v: 1;
  amplop: Amplop[];
};

async function buatAmplop(
  tujuanPubHex: string,
  isi: Uint8Array
): Promise<Amplop> {
  const tujuanPub = hexKeBytes(tujuanPubHex);

  // Kunci sekali pakai untuk pesan ini saja — dibuang setelah dipakai.
  const ephRahasia = x25519.utils.randomSecretKey();
  const ephPub = x25519.getPublicKey(ephRahasia);

  const rahasiaBersama = x25519.getSharedSecret(ephRahasia, tujuanPub);
  const kunci = await turunkanKunciAES(
    rahasiaBersama,
    konteksKunci(ephPub, tujuanPub)
  );

  const nonce = crypto.getRandomValues(new Uint8Array(PANJANG_NONCE));
  const terkunci = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: buf(nonce) },
    kunci,
    buf(isi)
  );

  return {
    u: tujuanPubHex,
    e: bytesKeHex(ephPub),
    n: keBase64(nonce),
    c: keBase64(new Uint8Array(terkunci)),
  };
}

/**
 * Kunci satu pesan untuk BEBERAPA penerima sekaligus.
 * Pengirim selalu ikut jadi penerima — kalau tidak, ia tak bisa membaca
 * ulang pesannya sendiri (kunci pembuka hanya ada di sisi penerima).
 */
export async function kunciPesan(
  teks: string,
  tujuanPubHex: string[]
): Promise<string> {
  const isi = new TextEncoder().encode(teks);
  const unik = Array.from(new Set(tujuanPubHex));
  const amplop = await Promise.all(unik.map((t) => buatAmplop(t, isi)));
  const bungkus: PesanTerkunci = { v: 1, amplop };
  return JSON.stringify(bungkus);
}

/**
 * Buka pesan memakai kunci rahasia kita. Melempar kalau tidak ada amplop
 * untuk kita, atau kalau isinya sudah diubah orang (AES-GCM akan menolak).
 */
export async function bukaPesan(
  mentah: string,
  seedHex: string
): Promise<string> {
  const bungkus = JSON.parse(mentah) as PesanTerkunci;
  if (!bungkus || bungkus.v !== 1 || !Array.isArray(bungkus.amplop)) {
    throw new Error("Bentuk pesan tidak dikenali.");
  }

  const rahasiaKita = kunciRahasiaDariSeed(seedHex);
  const pubKita = bytesKeHex(x25519.getPublicKey(rahasiaKita));

  const amplop = bungkus.amplop.find((a) => a.u === pubKita);
  if (!amplop) throw new Error("Pesan ini bukan untukmu.");

  const ephPub = hexKeBytes(amplop.e);
  const rahasiaBersama = x25519.getSharedSecret(rahasiaKita, ephPub);
  const kunci = await turunkanKunciAES(
    rahasiaBersama,
    konteksKunci(ephPub, hexKeBytes(pubKita))
  );

  const terbuka = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: buf(dariBase64(amplop.n)) },
    kunci,
    buf(dariBase64(amplop.c))
  );

  return new TextDecoder().decode(terbuka);
}
