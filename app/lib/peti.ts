// MLSchat — "peti pemulihan" (Tahap 1, bagian yang tersisa).
//
// Ide dasarnya: identitas (nickname + seedHex + kodePublik) dicadangkan di
// server dalam bentuk terkunci, supaya bisa dipanggil kembali di HP lain
// lewat frasa pemulihan. Frasa itu sendiri TIDAK PERNAH dikirim ke server.
//
// PARAMETER DI BERKAS INI TERVERIFIKASI 25 Juli 2026 dari OWASP Password
// Storage Cheat Sheet (dicek langsung, bukan dari ingatan): Argon2id minimum
// aman = memori 19 MiB, t=2 (iterasi), p=1 (paralel). Argon2id tidak ada di
// WebCrypto browser, jadi dipakai pustaka @noble/hashes — sudah jadi
// dependensi proyek ini (dipakai juga untuk wordlist BIP39).
//
// Alurnya:
//   frasa 8 kata --Argon2id--> kunci induk 32 byte --HKDF-SHA256, 2 label-->
//     - id pencarian   (dikirim ke server, jadi penunjuk baris di tabel)
//     - kunci pengunci (AES-256-GCM, TIDAK PERNAH dikirim ke server)
//
// Kenapa garam Argon2id-nya TETAP, bukan acak per pengguna? Karena belum ada
// sistem akun di server (server tidak tahu "ini siapa" sebelum peti-nya
// ditemukan) — kalau garamnya acak dan disimpan di server, kita butuh tahu
// dulu baris mana yang dicari untuk membaca garamnya, padahal garam itu
// sendiri yang dipakai menemukan barisnya. Ini aman karena kekuatan
// sesungguhnya ada di 88 bit acak frasa (keputusan Beye 25 Juli 2026) —
// bukan di garamnya. Garam acak berguna melawan tabel pelangi lintas-situs
// untuk kata sandi karangan manusia; frasa di sini dibuatkan aplikasi,
// jadi tidak relevan.
//
// BELUM DIKERJAKAN (sengaja ditunda, lihat CLAUDE.md): mengganti frasa.
// Itu perlu frasa LAMA untuk menghapus peti lama (supaya frasa lama benar-
// benar berhenti berlaku) — perlu layar tersendiri, tidak dipaksakan di sini.

import { argon2idAsync } from "@noble/hashes/argon2.js";
import { bytesKeHex, buf, dariBase64, keBase64 } from "./kripto";
import { ambilKlien } from "./supabase";
import type { Identitas } from "./identity";

const GARAM_TETAP = new TextEncoder().encode("mlschat/peti/garam-tetap/v1");

// OWASP Password Storage Cheat Sheet — minimum Argon2id yang direkomendasikan.
const PARAM_ARGON2 = { t: 2, m: 19 * 1024, p: 1, dkLen: 32 } as const;

function rapikanFrasa(frasa: string): string {
  return frasa.trim().toLowerCase().replace(/\s+/g, "-");
}

async function turunanUtama(frasa: string): Promise<Uint8Array> {
  const bersih = new TextEncoder().encode(rapikanFrasa(frasa));
  return argon2idAsync(bersih, GARAM_TETAP, PARAM_ARGON2);
}

async function hkdfPecah(
  ikm: Uint8Array,
  info: string,
  panjangByte: number
): Promise<Uint8Array> {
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

/**
 * Dari satu frasa, turunkan id pencarian (publik) + kunci pengunci (rahasia).
 * Diekspor supaya bisa diuji langsung (lihat uji/peti.mts) tanpa perlu
 * menyambung ke Supabase.
 */
export async function turunanPeti(
  frasa: string
): Promise<{ id: string; kunci: CryptoKey }> {
  const utama = await turunanUtama(frasa);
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

/**
 * Kunci lalu simpan/perbarui peti identitas di server, terkunci dengan frasa.
 * Mengembalikan `id` peti (penunjuk baris) supaya pemanggilnya bisa menyimpan
 * penunjuk itu di perangkat — dipakai untuk mencabut peti lama saat frasa
 * diganti. `id` ini bukan rahasia: nilainya memang dikirim ke server.
 */
export async function simpanPetiKeServer(
  frasa: string,
  identitas: Identitas
): Promise<string> {
  const { id, kunci } = await turunanPeti(frasa);

  const isi = new TextEncoder().encode(JSON.stringify(identitas));
  const nonce = crypto.getRandomValues(new Uint8Array(12));
  const terkunci = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: buf(nonce) },
    kunci,
    buf(isi)
  );

  const klien = await ambilKlien();
  const { error } = await klien.from("peti").upsert(
    {
      id,
      nonce: keBase64(nonce),
      data: keBase64(new Uint8Array(terkunci)),
    },
    { onConflict: "id" }
  );
  if (error) throw error;
  return id;
}

/**
 * Cabut peti lama memakai penunjuk barisnya (bukan frasanya).
 *
 * Ini yang membuat "ganti frasa" mungkin walau frasa LAMA sudah hilang:
 * penunjuk baris disimpan di perangkat saat peti dibuat, jadi barisnya bisa
 * dihapus tanpa perlu membuka isinya. Aman: tanpa frasa, isi baris itu memang
 * tidak bisa dibaca siapa pun — menghapusnya hanya membuang sandi yang sudah
 * tidak ada kuncinya.
 *
 * Sengaja TIDAK melempar galat: mencabut peti lama adalah kerja bersih-bersih.
 * Kalau gagal (jaringan putus, misalnya), frasa BARU tetap sudah tersimpan dan
 * tetap berfungsi — jangan sampai kegagalan sepele ini membuat pengguna
 * mengira frasa barunya tidak jadi.
 */
export async function cabutPetiLama(id: string): Promise<boolean> {
  try {
    const klien = await ambilKlien();
    const { error } = await klien.from("peti").delete().eq("id", id);
    if (error) throw error;
    return true;
  } catch (e) {
    console.error("Peti lama gagal dicabut (frasa baru tetap berlaku):", e);
    return false;
  }
}

/**
 * Cari & buka peti pakai frasa. Kembalikan `null` kalau tidak ada peti
 * dengan id itu (bisa berarti frasa salah, atau memang belum pernah
 * dibuat — dua kemungkinan itu sengaja tidak dibedakan, supaya tidak
 * membocorkan info ke penebak).
 */
export async function ambilPetiDariServer(
  frasa: string
): Promise<{ identitas: Identitas; petiId: string } | null> {
  const { id, kunci } = await turunanPeti(frasa);

  const klien = await ambilKlien();
  const { data, error } = await klien
    .from("peti")
    .select("nonce, data")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  try {
    const terbuka = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: buf(dariBase64(data.nonce)) },
      kunci,
      buf(dariBase64(data.data))
    );
    const identitas = JSON.parse(
      new TextDecoder().decode(terbuka)
    ) as Identitas;
    // Penunjuk baris ikut dikembalikan supaya perangkat baru pun bisa
    // mengganti frasa nanti tanpa mengulang perhitungan Argon2id yang berat.
    return { identitas, petiId: id };
  } catch {
    throw new Error(
      "Petinya ditemukan tapi tidak bisa dibuka — kemungkinan datanya rusak."
    );
  }
}
