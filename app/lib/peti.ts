// MLSchat — "peti pemulihan".
//
// Ide dasarnya tidak berubah sejak awal: identitas (nickname + seedHex +
// kodePublik) dicadangkan di server dalam bentuk TERKUNCI, supaya bisa
// dipanggil kembali di HP lain. Kunci pembukanya tidak pernah dikirim
// ke server.
//
// ═══ YANG BERUBAH 30 JULI 2026: SUMBER KUNCINYA ═══
//
// DULU: frasa 8 kata --Argon2id--> kunci induk.
// Ditinggalkan karena bebannya tidak masuk akal untuk aplikasi ngobrol —
// pengguna harus menulis 8 kata Inggris acak di kertas dan menjaganya
// seumur hidup. Beye, pemilik proyek ini, kehilangan identitasnya sendiri
// persis karena itu (29 Juli 2026).
//
// SEKARANG: sidik jari / Face ID --PRF--> rahasia 32 byte.
// Lihat `passkey.ts` untuk cara kerja dan batas dukungannya.
//
// Yang TIDAK berubah — dan memang sengaja tidak diubah, karena bagian ini
// sudah terbukti bekerja ujung-ke-ujung (29-30 Juli 2026):
//   rahasia 32 byte --HKDF-SHA256, 2 label-->
//     - id pencarian   (dikirim ke server, jadi penunjuk baris di tabel)
//     - kunci pengunci (AES-256-GCM, TIDAK PERNAH dikirim ke server)
// Bentuk tabel `peti` (id/nonce/data) juga tidak berubah sama sekali.
//
// Kenapa tidak perlu Argon2id lagi? Argon2id dulu dipakai untuk memperlambat
// penebakan, karena frasa buatan manusia bisa digempur luring. Rahasia dari
// PRF adalah 32 byte acak penuh dari perangkat keras — tidak ada yang bisa
// ditebak, jadi memperlambat tidak ada gunanya. HKDF sudah cukup dan benar.

import { bytesKeHex, buf, dariBase64, keBase64 } from "./kripto";
import { ambilKlien } from "./supabase";
import type { Identitas } from "./identity";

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
 * Dari rahasia 32 byte (hasil sidik jari), turunkan id pencarian (publik)
 * + kunci pengunci (rahasia). Diekspor supaya bisa diuji langsung
 * (lihat uji/peti.mts) tanpa perlu perangkat maupun Supabase.
 */
export async function turunanPeti(
  rahasia: Uint8Array
): Promise<{ id: string; kunci: CryptoKey }> {
  if (rahasia.length < 32) {
    throw new Error("Rahasia pembuka peti terlalu pendek.");
  }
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

/**
 * Kunci lalu simpan/perbarui peti identitas di server.
 * Mengembalikan `id` peti (penunjuk baris) supaya pemanggilnya bisa menyimpan
 * penunjuk itu di perangkat — dipakai untuk mencabut peti lama kalau kuncinya
 * diganti. `id` ini bukan rahasia: nilainya memang dikirim ke server.
 */
export async function simpanPetiKeServer(
  rahasia: Uint8Array,
  identitas: Identitas
): Promise<string> {
  const { id, kunci } = await turunanPeti(rahasia);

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
 * Penunjuk baris disimpan di perangkat saat peti dibuat, jadi barisnya bisa
 * dihapus tanpa perlu membuka isinya. Aman: tanpa kuncinya, isi baris itu
 * memang tidak bisa dibaca siapa pun — menghapusnya hanya membuang sandi
 * yang sudah tidak ada kuncinya.
 *
 * Sengaja TIDAK melempar galat: mencabut peti lama adalah kerja bersih-bersih.
 * Kalau gagal (jaringan putus, misalnya), peti BARU tetap sudah tersimpan dan
 * tetap berfungsi — jangan sampai kegagalan sepele ini membuat pengguna
 * mengira cadangan barunya tidak jadi.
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
 * Cari & buka peti. Kembalikan `null` kalau tidak ada peti dengan id itu
 * (bisa berarti sidik jarinya milik passkey lain, atau petinya memang belum
 * pernah dibuat — dua kemungkinan itu sengaja tidak dibedakan).
 */
export async function ambilPetiDariServer(
  rahasia: Uint8Array
): Promise<{ identitas: Identitas; petiId: string } | null> {
  const { id, kunci } = await turunanPeti(rahasia);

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
    // Penunjuk baris ikut dikembalikan supaya perangkat hasil pemulihan
    // juga bisa mencabut peti lama kalau kuncinya diganti nanti.
    return { identitas, petiId: id };
  } catch {
    throw new Error(
      "Petinya ditemukan tapi tidak bisa dibuka — kemungkinan datanya rusak."
    );
  }
}
