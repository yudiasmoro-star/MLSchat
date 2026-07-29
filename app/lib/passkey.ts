// MLSchat — kunci peti pemulihan dari sidik jari / Face ID.
//
// KENAPA BERKAS INI ADA
// Sampai 30 Juli 2026, peti pemulihan dibuka oleh frasa 8 kata yang harus
// ditulis pengguna di kertas. Rancangan itu ditinggalkan setelah Beye —
// pemilik proyek ini sendiri — kehilangan identitasnya karena membersihkan
// data browser tanpa pernah sempat menulis frasanya. Kalau pemiliknya saja
// gagal, pengguna awam pasti gagal.
//
// Gantinya: kunci peti diturunkan dari PASSKEY milik pengguna, lewat
// perluasan WebAuthn bernama PRF. Pengguna cukup menempelkan jari.
//
// CARA KERJANYA (analogi)
// Passkey itu seperti gembok yang tersimpan di brankas HP (dan ikut
// tersalin ke akun Apple/Google pengguna). PRF membuat gembok itu sanggup
// mengeluarkan satu "nomor rahasia" yang SELALU SAMA untuk aplikasi kita,
// tapi cuma mau mengeluarkannya setelah jari pemiliknya menempel. Nomor
// itulah yang kita pakai membuka peti. Nomornya tidak pernah dikirim ke
// mana pun, dan tidak bisa dibaca aplikasi lain.
//
// YANG SUDAH DIVERIFIKASI (30 Juli 2026, ke sumber, bukan dari ingatan):
//   - PRF bekerja dengan passkey iCloud Keychain di Safari 18+ / iOS 18.4+
//     (versi 18.0–18.3 sempat punya bug kehilangan data — sudah diperbaiki).
//   - Android: dukungan kuat. Windows Hello: sejak pembaruan Februari 2026.
//   - YANG TIDAK DIDUKUNG: kunci fisik USB/NFC (YubiKey) dan alur QR
//     antar-perangkat. Dua-duanya bukan cara pakai MLSchat, jadi tidak apa.
//   Sumber: corbado.com/blog/passkeys-prf-webauthn, developers.yubico.com
//
// BATAS YANG HARUS DIKATAKAN JUJUR KE PENGGUNA
// Jalan pulang mereka menumpang pada akun Apple/Google mereka. Kalau akun
// itu hilang dan tidak ada perangkat lain yang masih memegang identitasnya,
// MLSchat tidak bisa mengembalikan apa pun. Ini harus tertulis di layar,
// bukan disembunyikan.
//
// ⚠️ PASSKEY TERIKAT SATU NAMA DOMAIN. Sidik jari yang dibuat di
// mlschat.vercel.app TIDAK dikenali di mlschat.yudi.biz.id. `rp.id` sengaja
// TIDAK diisi supaya mengikuti alamat yang sedang dibuka — tapi sebelum ada
// pengguna sungguhan, satu alamat resmi harus dipilih dan yang lain
// dialihkan. Lihat CLAUDE.md.

// Salt tetap untuk PRF. Bukan rahasia — fungsinya memisahkan "nomor rahasia"
// milik MLSchat dari milik aplikasi lain yang memakai passkey yang sama.
const SALT_PRF = new TextEncoder().encode("mlschat/peti/prf/v1");

export type HasilSidikJari = {
  rahasia: Uint8Array; // 32 byte — bahan kunci peti
};

/** Galat yang sudah diterjemahkan ke bahasa awam. */
export class GalatSidikJari extends Error {
  readonly dibatalkan: boolean;
  constructor(pesan: string, dibatalkan = false) {
    super(pesan);
    this.name = "GalatSidikJari";
    this.dibatalkan = dibatalkan;
  }
}

function acak(n: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(n));
}

/** Apakah perangkat ini punya sidik jari / Face ID yang bisa dipakai? */
export async function dukunganSidikJari(): Promise<boolean> {
  try {
    if (typeof window === "undefined") return false;
    if (!window.PublicKeyCredential) return false;
    if (!window.isSecureContext) return false;
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

/** Ubah galat WebAuthn jadi kalimat yang bisa dipahami tanpa jargon. */
function terjemahkan(e: unknown): GalatSidikJari {
  const nama = e instanceof Error ? e.name : "";
  if (nama === "NotAllowedError") {
    return new GalatSidikJari(
      "Sidik jarinya dibatalkan atau kelamaan menunggu. Coba lagi kalau sudah siap.",
      true
    );
  }
  if (nama === "InvalidStateError") {
    return new GalatSidikJari(
      "Perangkat ini sudah punya kunci MLSchat. Coba pilih 'Saya sudah punya identitas'."
    );
  }
  if (nama === "NotSupportedError" || nama === "SecurityError") {
    return new GalatSidikJari(
      "Browser di perangkat ini belum mendukung pengaman sidik jari untuk MLSchat."
    );
  }
  return new GalatSidikJari(
    "Sidik jarinya tidak bisa dibaca. Coba sekali lagi, atau pakai berkas kunci."
  );
}

/** Ambil hasil PRF dari sebuah credential, kalau platformnya mengembalikannya. */
function bacaPrf(cred: PublicKeyCredential): Uint8Array | null {
  const ext = cred.getClientExtensionResults() as {
    prf?: { enabled?: boolean; results?: { first?: ArrayBuffer } };
  };
  const first = ext.prf?.results?.first;
  return first ? new Uint8Array(first) : null;
}

/**
 * Minta "nomor rahasia" dari passkey yang SUDAH ada di perangkat/akun ini.
 * Dipakai saat memulihkan identitas di HP baru.
 */
export async function ambilKunciSidikJari(): Promise<HasilSidikJari> {
  let cred: PublicKeyCredential | null;
  try {
    cred = (await navigator.credentials.get({
      publicKey: {
        challenge: acak(32),
        userVerification: "required",
        // Kosong = biarkan perangkat menawarkan passkey MLSchat yang ia punya.
        // Ini yang membuat pemulihan di HP BARU bisa jalan tanpa tahu apa pun.
        allowCredentials: [],
        extensions: { prf: { eval: { first: SALT_PRF } } },
      } as PublicKeyCredentialRequestOptions,
    })) as PublicKeyCredential | null;
  } catch (e) {
    throw terjemahkan(e);
  }

  if (!cred) {
    throw new GalatSidikJari("Tidak ada kunci MLSchat di perangkat ini.");
  }

  const rahasia = bacaPrf(cred);
  if (!rahasia || rahasia.length < 32) {
    throw new GalatSidikJari(
      "Perangkat ini mengenali sidik jarimu, tapi belum bisa memakainya untuk membuka peti. " +
        "Kalau kamu punya berkas kunci, pakai itu."
    );
  }
  return { rahasia };
}

/**
 * Buat passkey BARU untuk identitas ini, lalu ambil "nomor rahasia"-nya.
 *
 * Catatan penting: sebagian platform TIDAK mengembalikan hasil PRF pada saat
 * passkey dibuat — hanya menyatakan "enabled". Karena itu, kalau hasilnya
 * kosong, kita langsung meminta sekali lagi lewat alur baca biasa. Ini pola
 * yang disarankan dokumentasi PRF, bukan akal-akalan.
 */
export async function buatKunciSidikJari(
  nickname: string,
  kodePublik: string
): Promise<HasilSidikJari> {
  let cred: PublicKeyCredential | null;
  try {
    cred = (await navigator.credentials.create({
      publicKey: {
        challenge: acak(32),
        rp: { name: "MLSchat" }, // tanpa id -> ikut alamat yang sedang dibuka
        user: {
          // Bukan rahasia: kode publik memang untuk dibagikan.
          id: new TextEncoder().encode(kodePublik),
          name: kodePublik,
          displayName: nickname || kodePublik,
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 }, // ES256
          { type: "public-key", alg: -257 }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          // Wajib "required" supaya passkey-nya bisa ditemukan sendiri di HP
          // baru tanpa perlu tahu id-nya lebih dulu.
          residentKey: "required",
          userVerification: "required",
        },
        extensions: { prf: { eval: { first: SALT_PRF } } },
      } as PublicKeyCredentialCreationOptions,
    })) as PublicKeyCredential | null;
  } catch (e) {
    throw terjemahkan(e);
  }

  if (!cred) {
    throw new GalatSidikJari("Pembuatan kunci sidik jari tidak selesai.");
  }

  const langsung = bacaPrf(cred);
  if (langsung && langsung.length >= 32) return { rahasia: langsung };

  // Platform ini tidak memberi hasil PRF saat pembuatan — minta sekali lagi.
  return ambilKunciSidikJari();
}
