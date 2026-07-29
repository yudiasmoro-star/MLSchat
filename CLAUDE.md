# MLSchat — Konteks & Aturan Kerja

> Berkas ini dibaca **otomatis** oleh Claude setiap kali bekerja di folder ini.
> Karena tersimpan **di dalam folder MLSchat**, isinya ikut ke mana pun folder
> ini dipindahkan atau disalin — termasuk ke komputer lain.
> **Selalu perbarui berkas ini setiap ada keputusan baru.**

Terakhir diperbarui: **30 Juli 2026**

> ## 🔑 PERUBAHAN BESAR 30 JULI 2026 — FRASA 8 KATA DIHAPUS
>
> Pemulihan identitas **tidak lagi memakai frasa 8 kata**. Diganti
> **sidik jari / Face ID** (passkey + perluasan WebAuthn PRF), dengan
> **berkas kunci** sebagai jaring pengaman untuk perangkat yang tidak
> mendukung. Keputusan Beye setelah ia sendiri kehilangan identitasnya.
> **Jangan hidupkan lagi frasa 8 kata tanpa alasan baru.**
> **SUDAH TAYANG 30 Jul 2026** (commit `3802f77`), diverifikasi di browser
> pada **https://mlschat.yudi.biz.id** — kini **alamat resmi** pilihan Beye.
> **Sidik jari sungguhan masih BELUM diuji** — butuh HP Beye.
>
> ⚠️ **Pengalihan `mlschat.vercel.app` → alamat resmi BELUM dipasang** —
> sengaja, sampai sidik jari Beye terbukti bekerja. Selama itu, alamat lama
> masih berguna sebagai jaring pengaman terakhir.
> Detail lengkap: bagian "PEMULIHAN SIDIK JARI" di bawah.

> ## 📍 DI MANA KITA BERHENTI (akhir sesi 30 Juli 2026)
>
> **Yang menunggu Beye — satu langkah saja:**
> Buka **mlschat.yudi.biz.id** di HP → bagian **"Jalan pulang"** → tekan
> **"Amankan dengan sidik jari"**. Sesudah itu kabari hasilnya.
>
> - Jali (`BGK7HJJY`) **sudah pindah** ke alamat resmi lewat berkas kunci
>   (dikonfirmasi Beye 30 Jul). Tapi **sidik jarinya BELUM dipasang** —
>   dicek dari server: tabel `peti` masih 2 baris lama, belum ada baris
>   hasil PRF.
> - Jadi cadangan Jali saat ini **hanya berkas kunci di folder Unduhan
>   Beye**. ⚠️ **Jangan suruh Beye menghapus berkas itu maupun kertas 8
>   katanya** sampai sidik jari terbukti.
> - Kalau Beye lapor tombolnya tidak ada / tidak jalan: tanyakan apakah yang
>   muncul justru penjelasan "perangkat ini tidak mendukung". Dua penyebab
>   tersering sudah ditulis di tampilan (layar HP belum dikunci PIN/pola,
>   atau halaman dibuka dari dalam aplikasi lain seperti WhatsApp).
>
> **Sesudah sidik jari terbukti, urutannya:**
> 1. Cek server: harus muncul baris `peti` BARU (bukan `1666a803`/`9421db02`).
>    Baris lama Jali `9421db02` semestinya tercabut otomatis.
> 2. Pasang pengalihan `mlschat.vercel.app` → `mlschat.yudi.biz.id`.
> 3. Baru berkas kunci di Unduhan & kertas 8 kata boleh dimusnahkan.
> 4. Tawarkan: hapus 1 baris peti mati `1666a803` (menunggu izin Beye sejak
>    29 Jul), lalu lanjut Tahap 3 (undangan link & QR).

> ## ⚡ BACA INI DULU — ringkasan 30 detik
>
> - **Tahap 2 (chat 1-1 terenkripsi) SUDAH SELESAI** dan terbukti ujung-ke-ujung
>   di produksi, 25 Jul 2026. Ini tahap paling menentukan, dan sudah lewat.
> - **Tahap 1 selesai, TAPI cara pemulihannya sudah diganti total.** Sempat
>   memakai frasa 8 kata (terbukti ujung-ke-ujung 29 Jul), lalu **dihapus
>   30 Jul** dan diganti sidik jari — lihat kotak di atas. Kalau menemukan
>   tulisan lama soal "frasa"/"peti pemulihan pakai kata", itu riwayat,
>   bukan keadaan sekarang.
> - **Riset kripto sudah selesai** (RFC 9180, RFC 9420, MDN, OWASP). Jangan
>   diulang dari nol. Kalau WebSearch error, pakai `curl` — lihat bagian 5.
>   **Update 29 Jul: WebSearch sudah normal lagi** (sempat error 24-25 Jul).
> - **Jangan ungkit rotasi kunci Supabase** — Beye sudah menyatakan itu tidak
>   perlu dikhawatirkan (25 Jul 2026).
> - **Jangan pernah memasang klaim fitur yang belum jadi** di tampilan.
> - **⚠️ POLA KESALAHAN YANG SUDAH TERJADI DUA KALI — periksa tiap kali
>   menulis tampilan:** setiap fitur yang punya keadaan "sudah beres"
>   cenderung saya buat menyembunyikan jalan menuju keadaan yang LEBIH BAIK.
>   29 Jul: tombol frasa hilang begitu peti aktif. 30 Jul: tombol sidik jari
>   hilang begitu ada berkas kunci — persis kesalahan yang sama, di kode yang
>   baru, setelah pelajarannya sudah ditulis di berkas ini. Beye yang
>   menemukan keduanya, bukan saya. **Sebelum selesai menulis layar mana pun:
>   daftar semua keadaan pengguna, lalu pastikan tiap keadaan masih punya
>   jalan keluar dan jalan naik.**
> - **Jangan biarkan tampilan diam-diam berbeda antar perangkat.** Kalau
>   sebuah tombol tidak bisa muncul di HP tapi muncul di laptop, tuliskan
>   alasannya di layar. Beye menegur ini 30 Jul: tanpa penjelasan, itu
>   terbaca sebagai aplikasi yang tidak konsisten — dan penilaian itu adil.
> - **29 Jul: "penjaga malam" Supabase SUDAH aktif di produksi** (workflow
>   GitHub Actions, sudah di-push & terbukti jalan — lihat bagian 5A).

---

## 1. Siapa pemilik proyek ini

- Nama panggilan: **Beye** (email: yudiasmoro@gmail.com)
- **Visioner & penggemar teknologi AI, TAPI non-programmer** — tidak memahami
  script, coding, atau programming sama sekali.
- Perannya: pemberi ide, visi, dan keputusan. Claude: eksekutor teknis penuh.

### Cara berkomunikasi dengannya (WAJIB)

1. **Bahasa Indonesia yang awam.** Tanpa jargon. Kalau jargon terpaksa dipakai,
   jelaskan artinya di tempat itu juga.
2. **Jangan pernah berasumsi ia bisa membaca atau memeriksa kode.** Kebenaran
   kode 100% tanggung jawab Claude.
3. Pakai **analogi konkret** (peti, gudang, gembok, kunci) — terbukti paling
   efektif untuk menjelaskan konsep keamanan ke Beye.
4. **Tunjukkan bukti yang bisa ia lihat sendiri**, bukan klaim. Setiap tahap
   pengerjaan harus menghasilkan sesuatu yang bisa ia buka di HP-nya.
5. **Jujur soal kelemahan dan risiko**, jangan dihaluskan. Beye menghargai ini
   dan mengambil keputusan berdasarkan itu.
6. Kalau ia bingung atau ingin ganti arah — **ikuti tanpa keberatan**. Ia pernah
   minta izin untuk berpindah topik; tidak perlu izin.

### Aturan riset (WAJIB, diminta langsung oleh Beye)

**Selalu lakukan riset mendalam ke sumber resmi & komunitas terbaru sebelum
menulis kode atau memberi jawaban teknis.** Jangan menjawab dari ingatan.
Prinsip Beye: versi terbaru = penyempurnaan (kecuali soal kecocokan antar
teknologi — di situ kompatibilitas menang atas kebaruan).

Kalau alat pencarian sedang error, **katakan terus terang** dan tandai bagian
yang belum terverifikasi (jangan diam-diam menebak).

---

## 2. Apa yang sedang dibangun

**MLSchat** — aplikasi obrolan berbasis web (PWA), terenkripsi ujung-ke-ujung,
untuk teman dekat & komunitas tertutup. Bukan APK. Biaya seminim mungkin.

Nama sebelumnya: "Bincang-Bincang", lalu "Bincang". **Final: MLSchat**
(24 Juli 2026) — diambil dari MLS, teknologi enkripsi grupnya.

### Dua pembeda utama

1. **MLS (RFC 9420)** untuk enkripsi grup — grup Telegram tidak E2E; ini iya.
2. **Identitas tanpa nomor HP** — kunci digital milik sendiri, portabel.

### Stack

| Bagian | Dipakai |
|---|---|
| Kode | GitHub |
| Tampilan / hosting | Vercel |
| Database, realtime, penyimpanan | Supabase |
| Enkripsi grup | MLS — kandidat utama **MLS-TS** (TypeScript, Matrix Foundation). Alternatif: OpenMLS (Rust→WASM), mls-rs (AWS) |

---

## 3. Keputusan yang SUDAH DIKUNCI — jangan ditawar ulang

### Identitas & pemulihan — BERLAKU SEJAK 30 Juli 2026

Permintaan asli Beye (24 Jul): *"tidak bergantung apa pun (HP atau nomor),
tapi ada sesuatu yang mereka ingat. Apa pun tidak hilang, kecuali dari mereka
sendiri."* Bagian *"sesuatu yang mereka ingat"* akhirnya **ditinggalkan** —
lihat riwayat di bawah.

**Yang berlaku sekarang:**

- Kunci identitas dibuat **acak di perangkat** (32 byte), **BUKAN** diturunkan
  dari apa pun yang diingat pengguna. Keputusan ini bertahan sejak awal dan
  terbukti sangat berharga: cara pemulihan bisa diganti total tanpa siapa pun
  perlu membuat identitas baru.
- Identitas dicadangkan di server dalam **peti terenkripsi**.
- Peti dibuka oleh **sidik jari / Face ID** (passkey + WebAuthn PRF).
  Tidak ada yang dihafal, tidak ada yang ditulis.
- Jaring pengaman untuk perangkat yang tidak mendukung sidik jari:
  **berkas kunci** yang disimpan sendiri oleh pengguna. Tidak dikunci PIN —
  alasannya ada di `app/lib/berkasKunci.ts`.
- Konsekuensi yang harus selalu dikatakan jujur ke pengguna: jalan pulang
  mereka menumpang pada **akun Apple/Google** mereka. Kalau akun itu hilang
  dan tidak ada perangkat lain yang memegang identitasnya, MLSchat tidak bisa
  mengembalikan apa pun.
- Media dibatasi umurnya (± 30 hari) karena kuota gratis.

**Riwayat — kenapa frasa 8 kata dibuang (jangan diulang tanpa alasan baru):**

Rancangan 24–29 Juli memakai frasa yang dibuatkan aplikasi: mula-mula 6 kata,
lalu dinaikkan ke 8 kata (88 bit) setelah dihitung. Dibuka dengan Argon2id
(parameter OWASP) → HKDF. Semuanya **berfungsi** dan terbukti ujung-ke-ujung.

Yang membuatnya gagal bukan kriptografinya, melainkan manusianya: menulis 8
kata Inggris acak di kertas dan menjaganya seumur hidup terlalu berat untuk
aplikasi ngobrol. **Beye sendiri kehilangan identitasnya** (`S9BABDNJ`,
29 Jul) karena membersihkan data browser tanpa pernah sempat menulis frasanya.
Kalau pemilik proyeknya saja gagal, pengguna awam pasti gagal. Masalah yang
sama tercatat di proyek besar lain (Element/Matrix issue #15416).

Konsekuensi lama yang kini **tidak berlaku lagi**: "kekuatan sistem =
kekuatan frasa", "lupa frasa = hilang permanen", "siapa pun yang tahu frasa
bisa membaca seluruh riwayat".

### Ruang lingkup v1

MASUK: daftar/masuk tanpa nomor HP · chat 1-1 E2E · chat grup E2E (MLS) ·
kirim teks/foto/berkas · status terkirim-dibaca-mengetik · undangan link & QR ·
bisa dipasang di layar HP (PWA).

DITUNDA: telepon suara/video · pesan menghilang · notifikasi mulus di iPhone ·
skala ribuan pengguna.

### Batasan gratis (terverifikasi 24 Juli 2026)

- **Vercel Hobby:** fungsi maks 60 detik (tidak bisa menahan koneksi realtime —
  itu sebabnya butuh Supabase), 1 juta invocation, 100 GB transfer.
- **Supabase Free:** DB 500 MB, berkas 1 GB, 50.000 pengguna aktif/bulan,
  **200 koneksi realtime bersamaan**, 100 pesan/detik, proyek ditidurkan setelah
  1 minggu tidak aktif, maks 2 proyek aktif.
- Kesimpulan: cukup sampai ± 200 orang online bersamaan.

---

## 4. Aturan GitHub — JANGAN SAMPAI TERTUKAR AKUN

Beye punya **dua akun GitHub** di komputer yang sama:

| Akun | Untuk |
|---|---|
| `yudiasmoro-star` | **HANYA proyek MLSchat** ← selalu pakai yang ini di sini |
| `BeyeDev` | Proyek lain. **Jangan pernah dipakai di folder ini.** |

Tiga lapis pengaman yang harus selalu terpasang:

1. **Nama akun ditempel di URL remote:**
   `https://yudiasmoro-star@github.com/yudiasmoro-star/MLSchat.git`
2. **Identitas git dikunci per folder** (`git config user.name` / `user.email`
   lokal, bukan `--global`).
3. **Berkas ini** sebagai pengingat.

### Perilaku yang SUDAH DIUJI (24 Juli 2026)

Diuji dengan sengaja mengalihkan akun aktif gh ke `BeyeDev`, lalu mengakses repo
ini. Hasil: **git menolak dan berhenti** (`could not read Password for
'https://yudiasmoro-star@github.com'`) — TIDAK diam-diam memakai akun yang salah.

Artinya: **gagal secara aman**. Tertukar akun tidak mungkin terjadi tanpa
disadari; yang terjadi hanyalah akses ditolak.

Konsekuensinya: sebelum bekerja di folder ini, akun aktif gh **harus** diarahkan
ke akun proyek:

```
gh auth switch --user yudiasmoro-star
```

Kalau nanti bolak-balik ganti akun terasa merepotkan, opsi berikutnya adalah
kunci SSH terpisah per akun (alias host di `~/.ssh/config`) — tanpa perlu ganti
akun sama sekali. Belum dipasang; tawarkan kalau Beye mulai terganggu.

Sebelum push: **selalu cek** `gh auth status` dan `git config user.email` di
folder ini. Kalau yang muncul `BeyeDev`, hentikan dan beri tahu Beye.

Beye login sendiri (`gh auth login`). **Claude tidak pernah memegang password,
token, atau kredensial apa pun.**

---

## 5. Status & langkah berikutnya

Perancangan **selesai**. Rancangan lengkap: `RANCANGAN-FINAL-V1.md`.

Urutan pengerjaan (tiap tahap harus menghasilkan bukti yang bisa dilihat Beye):

| Tahap | Isi | Status |
|---|---|---|
| **0** | Fondasi: repo + Vercel + Supabase → web bisa dibuka dari HP | ✅ **SELESAI** (24 Jul 2026) |
| **1** | Daftar & masuk tanpa nomor HP + pemulihan | ✅ kode SELESAI & tayang — versi frasa terbukti ujung-ke-ujung (29 Jul), lalu **diganti sidik jari 30 Jul**. ⏳ **sidik jari sungguhan belum dibuktikan di HP Beye** |
| 2 | Chat 1-1 E2E — **tahap paling menentukan** | ✅ **SELESAI** (25 Jul 2026) — terbukti ujung-ke-ujung |
| 3 | Undangan link & QR | Belum |
| 4 | Grup terenkripsi (MLS) | Belum |
| 5 | Foto, berkas, status terkirim/dibaca/mengetik | Belum |
| 6 | Pemasangan di layar HP (PWA) + poles tampilan | Belum |

### Kondisi teknis nyata (per 24 Juli 2026)

- **Aplikasi:** Next.js 15 (App Router, TypeScript), React 19. Node v22.
  - `app/page.tsx` = alur daftar Tahap 1 (client component, state machine:
    welcome→naming→showphrase→home). Persistensi `localStorage`
    (`mlschat.identity.v0`) — tutup-buka tetap dikenali. TERVERIFIKASI di
    lokal & produksi 24 Jul 2026.
  - `app/lib/identity.ts` = buatFrasa() (BIP39 wordlist via @scure/bip39, pilih
    acak pakai crypto.getRandomValues + rejection sampling), buatSeedIdentitas()
    (32 byte acak), simpan/ambil/hapus identitas. `JUMLAH_KATA_FRASA=6`
    PROVISIONAL. Dep: `@scure/bip39` (dipakai HANYA wordlist-nya, aman).
  - `app/status/page.tsx` = halaman cek 3 pilar Tahap 0 (dipindah ke /status).
  - `app/globals.css`, `app/layout.tsx`.
  - **Desain "ruang tamu" TERPASANG (25 Jul 2026) — menggantikan percobaan
    "Liquid Glass 2026" yang tidak pernah di-commit.** Permintaan Beye:
    *"jangan yang menakutkan"*. Arah rasa: **tenang, jujur, hangat**.
    - Latar **kertas hangat** `#f7f3ec` (terang) / tinta hangat `#17140f`
      (gelap, ikut setelan HP lewat `prefers-color-scheme`). Bukan hitam
      kebiruan — hitam pekat terasa seperti bunker.
    - Aksen **amber** (`#a9761f` terang / `#d9af69` gelap) = cahaya lilin,
      bukan emas fintech. Hijau/merah HANYA untuk status nyata.
    - Tombol utama = tinta padat, bukan emas menyala.
    - DILARANG kembali: efek kaca (`backdrop-filter`), glow, bayangan
      berlapis, gambar 3D melayang, badge berkedip, gradient text.
    - Tipografi tetap Fraunces (judul saja) + Inter (teks).
    - `app/components/EncryptExplainer.tsx` = SATU-SATUNYA animasi, sudah
      disederhanakan: satu pesan tetap, sandi bergeser tiap 1,5 detik, teks
      bisa diganti lewat satu tombol kecil. Hormati kurangi-gerak.
    - Halaman /status sudah diselaraskan (kelas `.pillars`).
  - **ATURAN KEJUJURAN TAMPILAN (dikunci 25 Jul 2026).** Selama enkripsi belum
    dibangun, halaman TIDAK BOLEH memuat: badge "Enkripsi Aktif"/"E2E"/
    "MLS (RFC 9420)", chat simulasi yang berlagak terenkripsi, atau undangan
    QR/link palsu. Semuanya sudah dihapus. Halaman rumah kini menampilkan
    dua daftar terbuka: "yang sudah bisa dipakai" vs "belum jadi". Seed
    identitas disembunyikan di balik tombol "Tampilkan". Sesuai prinsip
    [[design-nilai-beye]]: tunjukkan bukti, jangan janji.
    CATATAN uji: klik-sintetis panel browser kadang tak mendarat; pakai
    javascript_tool .click() untuk verifikasi UI (aplikasinya sendiri normal).
  - **Tertunda di Tahap 1 (STATUS LAMA, lihat bagian Peti Pemulihan di bawah
    untuk status terkini 29 Jul 2026):** frasa→kunci (KDF), enkripsi peti,
    kirim peti ke Supabase, pemulihan di perangkat lain. Semua sudah
    dikerjakan — tinggal Beye menjalankan satu berkas SQL.

#### Tahap 2 — bagian A (pipa pesan) SELESAI DIKODE, 25 Jul 2026

- `supabase/skema-tahap2.sql` = tabel `profil` + `pesan` + RLS longgar
  (uji coba) + realtime. **BELUM dijalankan di Supabase** — Beye harus
  menempelnya sekali di SQL Editor. `psql` tidak terpasang di komputer Beye.
- `app/api/konfigurasi/route.ts` = menyerahkan SUPABASE_URL + PUBLISHABLE_KEY
  ke browser, supaya tidak perlu menambah env var `NEXT_PUBLIC_*` di Vercel.
  Kunci rahasia tidak pernah ikut.
- `app/lib/supabase.ts` = klien browser + `ruangBerdua()` (dua kode diurutkan
  lalu digabung "~", jadi kedua pihak selalu sampai di ruang yang sama).
- `app/chat/page.tsx` = layar uji coba: tukar kode → kirim pesan → realtime
  `postgres_changes` INSERT. Ada panel "lihat apa yang tersimpan di server"
  yang memperlihatkan teks masih terbaca — bahan pembanding kuat saat
  penguncian nanti dipasang.
- `identity.ts` + `kodePublik` (8 karakter, abjad tanpa 0/O/1/I/L). Sengaja
  **diacak sendiri, BUKAN potongan seedHex** — seed itu rahasia. Identitas
  lama otomatis dibuatkan kode saat dibuka (migrasi di `ambilIdentitas`).
- Terverifikasi di lokal: /api/konfigurasi `siap:true`; Supabase menyahut
  `PGRST205 table not found` (artinya URL+kunci benar, tinggal tabelnya);
  pesan galat sudah diterjemahkan ke bahasa awam.

#### Tahap 2 — bagian B (PENGUNCIAN) SELESAI DIKODE & TERUJI, 25 Jul 2026

- `app/lib/kripto.ts` — X25519 (ephemeral tiap pesan) → HKDF-SHA256 →
  AES-128-GCM. Sesuai cipher suite WAJIB MLS (lihat riset di bawah).
  - X25519 dari `@noble/curves` 2.2.0, **bukan** WebCrypto: WebCrypto X25519
    baru ada di Chrome 133+/Safari 17+, HP lebih tua akan gagal total.
    AES-GCM & HKDF tetap WebCrypto (dukungan sangat luas).
  - Kunci obrolan **diturunkan dari `seedHex`** yang sudah ada → seed tetap
    satu-satunya rahasia yang perlu dicadangkan peti nanti.
  - Satu pesan dibungkus jadi BEBERAPA amplop (penerima + pengirim sendiri).
    Tanpa amplop untuk diri sendiri, pengirim tak bisa baca ulang pesannya.
  - Konteks HKDF mengikat ephPub‖tujuanPub (pola HPKE) supaya kunci turunan
    tidak bisa dipakai ulang di percakapan lain.
- `uji/kripto.mts` — jalankan: `node --experimental-strip-types uji/kripto.mts`
  6 uji LULUS: sandi tidak memuat teks asli · penerima bisa buka · pengirim
  bisa buka · orang luar ditolak · **pesan yang diutak-atik ditolak** ·
  dua kuncian pesan sama menghasilkan sandi berbeda.
- `JUMLAH_KATA_FRASA` = **8** (keputusan Beye 25 Jul 2026, bukan lagi
  provisional). 8 × 11 bit = 88 bit.
#### ✅ TERBUKTI UJUNG-KE-UJUNG — 25 Juli 2026

Beye sudah menjalankan `supabase/skema-tahap2.sql`; tabel `profil` & `pesan`
ADA. Uji dilakukan dengan **dua pihak sungguhan di dua proses terpisah**:
browser (Beye, kode `Z6PSMKGC`) ↔ `uji/teman.mts` (kode `TEMANUJI`,
identitas & kunci sendiri).

Hasil:
1. Browser → teman: pesan terbuka utuh di sisi teman.
2. Teman → browser: balasan **muncul sendiri di layar tanpa memuat ulang**
   (realtime jalan), sudah dalam keadaan terbaca. Status ruang:
   "terkunci · tersambung langsung".
3. Nama panggilan lawan terbaca dari tabel `profil`.
4. **Dibaca memakai `SUPABASE_SECRET_KEY` (kunci induk, kuasa penuh atas
   database): tidak ada SATU KATA PUN dari pesan asli yang terlihat.**
   Hanya `{"v":1,"amplop":[…]}` berisi kunci ephemeral + sandi.

Cara mengulang uji ini:
`node --experimental-strip-types uji/teman.mts <KODE_BROWSER> "pesan"`

Catatan: 2 baris pesan uji masih tertinggal di database Beye (ruang
`TEMANUJI~Z6PSMKGC`) — sengaja dibiarkan supaya bisa dilihat sendiri.
Boleh dihapus kapan saja.

#### ✅ RISET KRIPTO SELESAI — TERVERIFIKASI 25 Juli 2026

**Cara mengakalinya (PENTING untuk sesi berikutnya):** WebSearch & WebFetch
tetap error (galat akses model `cc/claude-haiku-4-5`), TAPI jaringan keluar
lewat Bash/`curl` **terbuka**. Jadi: `curl` dokumen resminya ke scratchpad,
lalu baca sendiri pakai Grep/Read. Terbukti bekerja. **Jangan lagi menyimpulkan
"riset mustahil" hanya karena WebSearch mati.**

Sumber yang benar-benar diunduh & dibaca (bukan dari ingatan):

1. **RFC 9180 (HPKE)** — registry KEM: `0x0020 = DHKEM(X25519, HKDF-SHA256)`,
   Nsecret/Nenc/Npk/Nsk = 32, kolom Recommended = **yes**.
   Registry AEAD: `0x0001 AES-128-GCM`, `0x0002 AES-256-GCM`,
   `0x0003 ChaCha20Poly1305` (Nk 16/32/32, Nn 12, Nt 16).
2. **RFC 9420 (MLS)** §17.1 + teks: cipher suite **wajib** untuk MLS 1.0 =
   `MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519` (0x0001). Kutipan: "MLS
   clients MUST implement this cipher suite."
   → **KOREKSI usulan lama:** pakai **AES-128-GCM**, bukan AES-256-GCM, supaya
   Tahap 2 sebidang dengan Tahap 4 (MLS). Tanda tangan: **Ed25519**.
3. **MDN browser-compat-data** (`api/SubtleCrypto.json`) — X25519 di WebCrypto:
   **Chrome 133+, Safari 17+, Firefox 130+**; `safari_ios: "mirror"` → iOS
   Safari 17+ juga. Ed25519: Chrome 137+, Safari 17+, Firefox 129+.
   Ditambah uji langsung di browser Beye: X25519/Ed25519/AES-GCM/HKDF/PBKDF2
   semua **BISA**.
4. **OWASP Password Storage Cheat Sheet** — Argon2id minimum **19 MiB memori,
   t=2, p=1**. Kalau butuh FIPS: PBKDF2-HMAC-SHA256 **600.000** iterasi.
   Argon2id TIDAK ada di WebCrypto → pakai `@noble/hashes` 2.2.0 (punya
   `./argon2.js`; sekeluarga dengan `@scure/bip39` yang sudah dipakai).
5. **Kekuatan frasa** (dihitung dari wordlist BIP39 terpasang: 2048 kata =
   11 bit/kata): **6 kata = 66 bit**, 8 kata = 88 bit, 10 = 110, 12 = 132.
   Penilaian jujur: 66 bit + Argon2id kuat melawan penyerang biasa, tapi
   marginnya tipis dibanding norma 128 bit — dan peti itu tersimpan di server,
   jadi bisa digempur luring selamanya, sementara biaya serangan selalu turun.
   **Usul: naikkan ke 8 kata.** `JUMLAH_KATA_FRASA` masih PROVISIONAL →
   keputusan ada di Beye.

#### (Riwayat) Kebuntuan riset sebelumnya — 24 & awal 25 Jul 2026

WebSearch & WebFetch **error lagi** sepanjang sesi 25 Juli (galat akses model
`cc/claude-haiku-4-5`). Jadi parameter kripto **tetap belum terverifikasi** —
sama seperti 24 Juli.

Yang BERHASIL diverifikasi tanpa internet (uji langsung di browser, 25 Jul):
`X25519`, `Ed25519`, `ECDH P-256`, `AES-GCM`, `HKDF`, `PBKDF2` **semuanya
tersedia** di WebCrypto browser Chromium yang dipakai Beye.
**BELUM diuji di Safari/iPhone** — jangan diklaim aman untuk iPhone.

Keputusan Beye siang 25 Jul 2026 (sebelum riset berhasil): **tunggu riset**.
Syarat itu kini **sudah terpenuhi** — lihat bagian "RISET KRIPTO SELESAI"
di atas. Kode penguncian boleh ditulis, dengan susunan yang sudah terverifikasi.

Susunan penguncian yang dipakai (TERVERIFIKASI, sesuai cipher suite wajib MLS):
X25519 (kunci ephemeral tiap pesan) → HKDF-SHA256 → **AES-128-GCM**,
tanda tangan Ed25519.
Kelemahan yang HARUS diberitahukan ke Beye: tidak ada "double ratchet" seperti
Signal → kalau kunci identitas bocor, pesan lama ikut terbaca. Ini pilihan
sadar demi bisa naik ke MLS di Tahap 4.
- **Repo GitHub:** `yudiasmoro-star/MLSchat` (private), branch `main`, sudah
  beberapa commit. Remote: `https://yudiasmoro-star@github.com/yudiasmoro-star/MLSchat.git`.
- **Live di internet:** **https://mlschat.vercel.app** — halaman fondasi
  menampilkan 3 pilar SEMUA HIJAU (Kode/Hosting/Database), terverifikasi di
  produksi. Proyek Vercel: `yudiasmoro-2840s-projects/mlschat`, auto-deploy tiap
  push ke `main`. **Ketahuan 29 Jul 2026 (lewat log Vercel yang Beye kirim)**:
  domain sendiri **mlschat.yudi.biz.id** juga sudah tersambung ke proyek yang
  sama — dicek langsung di browser, tampil normal sama seperti alamat
  `.vercel.app`. Dua alamat ini menunjuk ke deployment yang sama.
- **Env vars di Vercel (sudah dipasang):** `SUPABASE_URL`,
  `SUPABASE_PUBLISHABLE_KEY` (yang aman/publik). Cek koneksi Supabase pakai
  endpoint `/auth/v1/health`.
- **Env lokal:** `.env` (diblokir git) berisi juga `SUPABASE_SECRET_KEY` &
  `SUPABASE_DB_PASSWORD`.

#### ✅ Penjaga malam Supabase — DIKERJAKAN 29 Juli 2026

Beye membawa 4 "red flag" hasil tinjauan dari luar (sepertinya konsultasi lain)
untuk divalidasi. Hasilnya:

1. **Frasa 8 kata** — sudah cocok dengan yang terpasang sejak 25 Jul. Tidak
   ada kerja baru. Catatan: kalimat "tidak bisa ditembus superkomputer masa
   depan" itu berlebihan untuk dipakai ke pengguna — untungnya tampilan
   sekarang tidak memakai bahasa seperti itu.
2. **Supabase tidur setelah 7 hari tanpa aktivitas** — dicek ulang ke
   [dokumentasi resmi Supabase](https://supabase.com/docs/guides/platform/free-project-pausing),
   benar. Solusinya sudah dikerjakan: workflow GitHub Actions
   `.github/workflows/jaga-supabase-tetap-hidup.yml`, mengetuk tabel `profil`
   tiap Senin & Kamis jam 03:00 UTC (jauh di bawah batas 7 hari). Memakai
   `SUPABASE_PUBLISHABLE_KEY` yang MEMANG kunci publik (sudah dikirim ke
   browser lewat `/api/konfigurasi`), jadi ditulis langsung di berkas
   workflow — **tidak perlu** Beye menambah apa pun di pengaturan GitHub.
   Sempat menunggu persetujuan di cabang `jaga-supabase-tetap-hidup`;
   **SUDAH digabung & didorong ke `main` 29 Jul 2026** (commit `06da66b`).
3. **Batas anggota grup (mis. 10 orang)** — masuk akal, tapi Tahap 4 (grup
   MLS) belum mulai sama sekali. Belum perlu diputuskan sekarang; tinjau
   lagi saat Tahap 4 dimulai.
4. **Paksa pasang ke layar utama supaya notifikasi jalan di iPhone** —
   faktanya benar (dicek: iOS 16.4+ mengharuskan itu). TAPI ini berbenturan
   dengan keputusan lama: "notifikasi mulus di iPhone" sudah masuk daftar
   **DITUNDA** untuk v1 (lihat bagian 3, "Ruang lingkup v1"). Belum ada
   keputusan baru untuk memajukannya — tinjau lagi saat mendekati Tahap 6
   (PWA) kalau Beye ingin mengubah cakupan v1.

#### 🔑 PEMULIHAN SIDIK JARI — dikerjakan 30 Juli 2026, BELUM TAYANG

**Kenapa berubah.** Rancangan lama (frasa 8 kata di kertas) meniru dompet
kripto. Untuk aplikasi ngobrol dengan teman, bebannya tidak sepadan — dan
buktinya keras: Beye, pemilik proyek ini, kehilangan identitasnya sendiri
karena tidak sempat menulis frasanya. Bukan cuma masalah kita: proyek
Matrix/Element punya laporan resmi berjudul persis "desain saat ini membuat
pengguna sangat mungkin kehilangan kunci pemulihannya"
(github.com/element-hq/element-web/issues/15416).

**Keputusan Beye 30 Juli 2026:** jalan pulang lewat sidik jari + perangkat
kedua; frasa 8 kata **dihapus sama sekali**; pekerjaan 29 Juli (cocokkan 3
kata) dibuang, mulai dari nol.

**Keputusan teknis Claude (dan alasannya):** tetap ada **satu** jaring
pengaman berupa berkas kunci, khusus perangkat yang tidak mendukung sidik
jari. Tanpa itu, pengguna tersebut tidak punya jalan pulang sama sekali —
persis masalah yang sedang dihapus. Tidak melanggar "hapus 8 kata": tidak
ada yang dihafal atau ditulis, dan pengguna berperangkat normal tidak
pernah melihat pilihan ini.

**Riset (30 Juli 2026, dicek ke sumber — jangan ulangi dari nol):**
- PRF bekerja dengan passkey iCloud Keychain di **Safari 18+ / iOS 18.4+**
  (18.0–18.3 sempat ada bug kehilangan data, sudah diperbaiki). Android
  kuat. Windows Hello sejak pembaruan Februari 2026.
- **TIDAK didukung:** kunci fisik USB/NFC (YubiKey) dan alur QR
  antar-perangkat. Dua-duanya bukan cara pakai MLSchat.
- Sumber: corbado.com/blog/passkeys-prf-webauthn, developers.yubico.com

**Berkas yang berubah:**
- BARU `app/lib/passkey.ts` — deteksi dukungan, buat & ambil kunci PRF.
  Menangani platform yang tidak mengembalikan PRF saat *create* (minta
  ulang lewat `get()`).
- BARU `app/lib/berkasKunci.ts` — unduh/baca berkas kunci. **Sengaja tanpa
  PIN**: PIN 6 angka cuma ~sejuta kemungkinan, tertebak cepat oleh yang
  sudah memegang berkasnya — rasa aman palsu plus satu hal lagi untuk
  dilupakan. Diganti kejujuran: "berkas ini setara kunci rumah".
- `app/lib/peti.ts` — Argon2id + frasa DIBUANG. `turunanPeti()` sekarang
  menerima 32 byte hasil PRF, lalu HKDF seperti biasa. **Bentuk tabel
  `peti` tidak berubah sama sekali.** Argon2id tidak perlu lagi karena
  rahasia PRF sudah 32 byte acak penuh — tidak ada yang bisa ditebak.
- `app/lib/identity.ts` — `buatFrasa`, `JUMLAH_KATA_FRASA`, wordlist BIP39
  dibuang. Field baru `caraPulih: "sidikJari" | "berkas"`.
- `app/page.tsx` — layar frasa & pulihkan-dengan-frasa diganti `amankan`
  dan `pulihkan`.
- **Dependensi dibuang:** `@scure/bip39` dan `@noble/hashes`. Halaman utama
  turun 12,1 kB → 8,0 kB; muat awal 200 kB → 188 kB.
- Waktu buka peti turun **±400 ms → 11 ms** (tidak ada Argon2id lagi).

**✅ ALAMAT RESMI = `mlschat.yudi.biz.id`** (diputuskan Beye 30 Jul 2026).
Passkey terikat nama domain: sidik jari dari `mlschat.vercel.app` TIDAK
dikenali di alamat resmi, dan penyimpanan browser pun terpisah per alamat.
`rp.id` sengaja tidak diisi di `passkey.ts` (ikut alamat yang sedang
dibuka), jadi tidak ada yang perlu diubah di kode saat pengalihan dipasang.

**Pengalihan alamat lama BELUM dipasang — dan itu disengaja.** Kalau
dipasang sebelum identitas dipindahkan, pengguna yang sudah terdaftar di
alamat lama akan membuka situs dan melihat layar sambutan; identitasnya
seolah lenyap, dan frasa 8 kata sudah tidak ada untuk menolong. Untuk itu
ditambahkan tombol **"Simpan berkas kunci"** yang kini tersedia kapan saja
di halaman rumah (commit terpisah). Urutan aman: ekspor di alamat lama →
muat di alamat resmi → amankan dengan sidik jari → baru pasang pengalihan
(bisa lewat `next.config` dengan pencocokan `host`, atau pengaturan domain
di Vercel).

**Bukti uji (30 Juli 2026):**
- `uji/peti.mts` ditulis ulang — 8 uji LULUS (id konsisten, beda 1 bit →
  id berubah total, sandi tidak memuat teks asli, buka ulang utuh, rahasia
  lain ditolak, data diutak-atik ditolak, rahasia pendek ditolak).
- Peramban: alur daftar → layar "Amankan dengan sidik jari" tampil benar;
  "Nanti saja" → halaman rumah menyebut terus terang identitas belum punya
  jalan pulang.
- Jalur berkas kunci diuji penuh: berkas salah ditolak dengan pesan awam;
  berkas benar → identitas kembali utuh byte-demi-byte; unduhan
  menghasilkan berkas bernama benar, berpenanda, berisi peringatan.
- `npm run build` bersih, konsol tanpa galat, tabel `peti` tidak tersentuh.
- **BELUM DIUJI: sidik jari sungguhan.** Butuh perangkat asli. Peramban
  panel melaporkan Windows Hello tersedia, tapi sengaja TIDAK dipicu —
  akan memunculkan dialog Windows di layar Beye tanpa aba-aba. Pembuktian
  harus di HP Beye.

**Bug yang tertangkap saat uji:** daftar "yang sudah bisa dipakai" sempat
memuat butir "Diamankan dengan sidik jari" — muncul tepat di atas
peringatan "belum punya jalan pulang". Daftar itu soal kemampuan aplikasi,
bukan status per identitas. Butirnya dibuang.

**Migrasi identitas lama:** identitas Beye `BGK7HJJY` ("Jali") masih pakai
peti berbasis frasa; peti itu tidak bisa dibuka versi baru. Setelah tayang,
Beye tinggal menekan "Amankan dengan sidik jari" — identitas, kode, dan
riwayat obrolan tetap utuh, yang dibuat ulang hanya petinya. Peti lama Jali
tidak bisa dicabut otomatis (dibuat sebelum `petiId` ada) → hapus manual
setelah peti baru terbukti. Kertas 8 kata boleh dibuang setelah itu.

#### 🏆 PETI PEMULIHAN TERBUKTI DALAM KEADAAN SUNGGUHAN — 29/30 Juli 2026

Bukan uji simulasi. Beye **benar-benar kehilangan** identitas `S9BABDNJ`
("beye") di komputernya setelah menjalankan *clear cache & site data* di
browser, sementara frasa 8 katanya memang tidak pernah ditulis. Identitas itu
**hilang permanen** — petinya ada di server tapi kuncinya tidak ada lagi di
dunia. Isinya: 4 pesan uji, umur 5 hari, tidak ada pengguna lain terdampak.

Yang menyelamatkan keadaan: HP Beye ternyata memegang identitas LAIN,
`BGK7HJJY` ("Jali", dibuat 25 Jul saat menguji obrolan dua pihak), dan di
situ layar frasa masih tampil. Beye menulis 8 katanya di kertas, menekan
simpan (peti baru masuk server 16:54:45 UTC), lalu **memulihkannya di
komputer yang site data-nya baru saja dibersihkan** — dan muncul
"Halo, Jali".

**Inilah uji ujung-ke-ujung yang paling sahih sejauh ini:** perangkat yang
benar-benar kosong, frasa dari kertas, tanpa bantuan apa pun dari Claude
(Claude tidak pernah melihat frasanya). Pemulihan terbukti operasi baca
saja — dua baris peti di server tidak berubah sedikit pun sesudahnya.

**⚠️ LUBANG PRODUK YANG DITEMUKAN — WAJIB DITUTUP SEBELUM ADA PENGGUNA ASLI.**
Membersihkan data situs di browser = identitas hilang selamanya kalau frasa
tidak tersimpan. Tidak ada penyimpanan web yang selamat dari tindakan itu
(localStorage & IndexedDB sama-sama terhapus), jadi obatnya bukan teknis
melainkan perilaku: buat menyimpan frasa jadi tak terhindarkan, dan ingatkan
ulang. Tombol "Lupa 8 katamu? Buat yang baru" (dibuat hari yang sama) menutup
sebagian — tapi hanya berguna selama masih ada SATU perangkat yang memegang
identitas itu. Belum dikerjakan; usul sudah disampaikan ke Beye 30 Jul 2026.

**Catatan identitas (biar tidak salah lagi):** identitas Beye yang hidup
sekarang adalah **`BGK7HJJY` — nickname "Jali"**, dan inilah satu-satunya
yang punya frasa tersimpan (di kertas Beye). `S9BABDNJ` ("beye") HILANG.
`Z6PSMKGC`, `6TT59S5H`, `KUUTKUE7`, `TEMANUJI` = identitas uji lama.
Baris peti `1666a803…` (16:10:55 UTC) adalah peti `S9BABDNJ` yang sudah
tidak ada kuncinya — sandi mati, menunggu izin Beye untuk dibuang.

#### 🔧 CACAT DITEMUKAN & DIPERBAIKI: jalan buntu saat frasa hilang (29 Jul 2026)

**Apa yang terjadi.** Beye membuat peti untuk identitasnya, lalu frasanya
hilang (tidak sempat ditulis). Ternyata **tidak ada jalan keluar sama sekali**:
tombol "Buat peti pemulihan sekarang" hanya dirender saat
`statusPeti !== "berhasil"`, jadi begitu peti aktif tombolnya lenyap. Pengguna
terkunci dengan peti yang tidak bisa dibuka dan tanpa cara membuat frasa baru.
Melanggar prinsip proyek sendiri: tidak boleh ada layar tanpa jalan keluar.
Penyebabnya: saat membangun fitur, yang dibayangkan cuma "pengguna yang belum
punya peti" — bukan "pengguna yang punya peti tapi kehilangan frasanya".

**Perbaikannya** (cabang `frasa-baru-tanpa-frasa-lama`):

- `identity.ts` — `Identitas` dapat field baru `petiId?: string`, yaitu
  penunjuk baris peti di server. **Bukan rahasia**: nilai yang sama persis
  sudah ada di server sebagai kolom `id`, dan frasa tidak bisa dihitung mundur
  darinya (Argon2id satu arah). `tandaiPetiTersimpan(id, petiId?)`.
- `peti.ts` — `simpanPetiKeServer` sekarang MENGEMBALIKAN `id`;
  `ambilPetiDariServer` mengembalikan `{identitas, petiId}` (supaya perangkat
  hasil pemulihan pun bisa ganti frasa tanpa mengulang Argon2id yang berat);
  fungsi baru `cabutPetiLama(id)` menghapus baris peti lama.
- **Inilah yang membuat "ganti frasa" akhirnya mungkin tanpa frasa LAMA** —
  utang lama di daftar bawah. Kuncinya: peti lama dicabut lewat penunjuk
  barisnya, bukan lewat frasanya.
- `cabutPetiLama` sengaja **tidak melempar galat**: mencabut peti lama itu
  kerja bersih-bersih. Kalau gagal, frasa BARU tetap sudah tersimpan dan
  berlaku — jangan sampai kegagalan sepele membuat pengguna mengira frasa
  barunya batal.
- **Urutan disengaja**: simpan peti BARU dulu, cabut yang lama belakangan.
  Kalau dibalik, gagal di tengah jalan bisa meninggalkan pengguna TANPA peti
  sama sekali — jauh lebih berbahaya daripada satu baris sandi usang.
- `page.tsx` — halaman rumah kini selalu punya jalan keluar: tombol
  "Lupa 8 katamu? Buat yang baru" → panel konfirmasi → layar frasa
  (mode `frasaBaru`) → "Pakai kata-kata ini".
- **Kejujuran tampilan**: kalau `petiId` TIDAK ada (identitas dibuat sebelum
  29 Jul 2026, termasuk milik Beye), layar frasa menampilkan catatan jujur
  bahwa frasa lama **tidak bisa dicabut** dan masih bisa membuka identitas
  kalau tercecer. Tidak ditutup-tutupi dengan kalimat manis.
- `globals.css` — `.btn.small` diberi `min-height: 48px`. **Diukur langsung
  di browser: tingginya cuma 42px**, di bawah patokan 48px yang dipakai
  proyek ini. Berlaku juga untuk tombol kecil lama ("Detail kunci",
  "Mulai mengobrol", "Hapus identitas", "Salin" di /chat) — semua kini 48px.

**Bukti uji (29 Jul 2026, dev lokal + Supabase produksi):**
1. Identitas gaya lama (peti aktif, tanpa `petiId`) → tombol MUNCUL (dulu
   tidak ada sama sekali) → frasa baru keluar → baris baru masuk ke server,
   `petiId` tersimpan di perangkat.
2. Diulang sekali lagi (kali ini `petiId` sudah ada) → baris peti LAMA
   **hilang sendiri** dari server, tinggal yang baru. Pencabutan terbukti.
3. Peti milik Beye tidak tersentuh sepanjang pengujian (dicek per baris).
4. Baris uji dibersihkan; tabel `peti` kembali hanya berisi 1 baris milik Beye.
5. `node --experimental-strip-types uji/peti.mts` → 7 uji LULUS.
6. `npm run build` bersih; tidak ada galat di konsol browser.

**Catatan jebakan (biar tidak terulang):** menjalankan `npm run build`
sementara `next dev` masih hidup membuat halaman dev jadi kosong — keduanya
berebut folder `.next`. Kalau halaman tiba-tiba blank, nyalakan ulang server
dev-nya; bukan kodenya yang rusak.

#### ✅ Peti pemulihan — SELESAI & TAYANG DI PRODUKSI, 29 Juli 2026

Sisa pekerjaan Tahap 1 (lihat "Keputusan yang SUDAH DIKUNCI" di bagian 3)
sekarang sudah dikerjakan:

- `app/lib/peti.ts` — frasa 8 kata → **Argon2id** (parameter OWASP: memori
  19 MiB, t=2, p=1, dari riset 25 Jul, lihat bagian "RISET KRIPTO SELESAI")
  → kunci induk 32 byte → **HKDF-SHA256** dipecah jadi 2 turunan: id
  pencarian (dikirim ke server) + kunci AES-256-GCM (TIDAK PERNAH dikirim).
  Argon2id dari `@noble/hashes` (sudah jadi dependensi, dipakai juga untuk
  wordlist BIP39) — tidak ada di WebCrypto browser.
- **Kenapa garam Argon2id-nya tetap** (bukan acak per pengguna): server
  belum punya sistem akun, jadi tidak ada tempat menyimpan garam acak
  SEBELUM baris peti-nya ditemukan (masalah ayam-telur). Amannya bukan dari
  garam — amannya dari 88 bit acak frasa itu sendiri (keputusan Beye 25 Jul).
- `supabase/skema-tahap1-peti.sql` — tabel `peti` (id, nonce, data), RLS
  longgar seperti tabel lain di tahap uji coba. **BELUM dijalankan di
  Supabase** — Beye perlu menempelnya SEKALI di SQL Editor, sama seperti
  `skema-tahap2.sql` dulu.
- `app/page.tsx` — begitu identitas baru dibuat, peti otomatis dikunci &
  dikirim ke server (tidak menahan pemakaian kalau gagal — ada status +
  tombol "Coba lagi"). Tombol "Saya sudah punya identitas" sekarang AKTIF
  → layar "Pulihkan identitas" (masukkan frasa → identitas & kode kembali
  seperti semula). Untuk identitas LAMA yang dibuat sebelum fitur ini ada
  (termasuk identitas Beye sendiri, kode `Z6PSMKGC`), ada tombol "Buat peti
  pemulihan sekarang" di halaman rumah — akan membuatkan frasa BARU (bukan
  memulihkan frasa lama yang memang tidak pernah tersimpan di mana pun).
- `uji/peti.mts` — jalankan: `node --experimental-strip-types uji/peti.mts`.
  7 uji LULUS (TANPA perlu Supabase — murni kripto): turunan Argon2id
  konsisten untuk frasa sama · frasa beda 1 kata → id beda · sandi tidak
  memuat teks asli · dibuka ulang dengan frasa sama → identitas utuh ·
  **dibuka dengan frasa lain ditolak** · **data yang diutak-atik ditolak**.
  Waktu turunan Argon2id ±400ms di laptop Beye — wajar untuk aksi sekali
  pakai (dikasih indikator "Memeriksa…" di tampilan).
- **Sudah diuji di browser (dev lokal)**: alur daftar → peti gagal
  tersimpan dengan pesan yang jelas ("tabelnya belum dibuat") + tombol coba
  lagi, BUKAN macet/error putih — persis seperti perilaku `skema-tahap2.sql`
  dulu sebelum tabelnya dibuat. Dikonfirmasi lewat `curl` langsung ke
  Supabase: `PGRST205 — Could not find the table 'public.peti'`. Artinya
  kodenya benar, tinggal tabelnya dibuat.
- **✅ IDENTITAS BEYE SENDIRI SUDAH PUNYA PETI — 29 Juli 2026 (sore).**
  Beye menekan sendiri tombol "Buat peti pemulihan sekarang" di produksi
  (16:10:55 UTC), jadi frasanya FRASA BARU — identitasnya dibuat sebelum
  fitur peti ada, frasa lama memang tidak pernah ada.
  **⚠️ KOREKSI PENTING — identitas Beye yang sebenarnya adalah `S9BABDNJ`
  (nickname huruf kecil "beye", dibuat 25 Jul 2026 WIB), BUKAN `Z6PSMKGC`.**
  `Z6PSMKGC` (nickname "Beye") ternyata identitas UJI lama dari 24 Jul.
  Catatan lama di berkas ini sempat salah menyebut `Z6PSMKGC` sebagai
  identitas Beye — jangan terulang. Dipastikan dari tangkapan layar halaman
  rumah Beye sendiri: nama "beye", kode `S9BABDNJ`, "Peti pemulihan aktif".
  Verifikasi server (`curl` + `SUPABASE_SECRET_KEY`): tabel `peti` 1 baris,
  isi asli 160 byte, nama/kode/kunci TIDAK terbaca sepotong pun.
  **CATATAN METODE — jangan diulangi:** sempat diklaim "160 byte = persis
  ukuran identitas `Z6PSMKGC`" sebagai bukti kepemilikan. Itu SALAH:
  `Z6PSMKGC` dan `S9BABDNJ` sama-sama 160 byte (nickname sama-sama 4 huruf,
  kode sama-sama 8 karakter). Ukuran ciphertext TIDAK bisa membedakan
  identitas. Yang benar-benar memastikan: catatan waktu (`diperbarui_pada`
  peti 16:10:55, pesan pertama dari `S9BABDNJ` 16:11:37 — 42 detik
  sesudahnya) + tangkapan layar Beye.
  Frasanya tidak pernah lewat chat — Claude sengaja menolak membuatkannya
  dari sini justru karena itu; ini pola yang harus dipertahankan.
  **BELUM dipastikan: uji pulih di browser lain untuk identitas ini**
  (per 29 Jul sore masih ditanyakan ke Beye).
- **Tombol "Buat peti pemulihan sekarang" diverifikasi di PRODUKSI**
  (29 Jul 2026) memakai identitas lama tiruan di browser panel: tombol
  muncul → frasa 8 kata keluar → status berubah "Peti pemulihan aktif" →
  baris masuk ke Supabase, isinya tidak terbaca. Baris & identitas uji
  itu sudah dihapus lagi.
- **✅ TERBUKTI UJUNG-KE-UJUNG — 29 Juli 2026.** Beye sudah menjalankan
  `skema-tahap1-peti.sql`. Uji nyata: daftar identitas ("Uji Pemulihan",
  kode `9FUUR5M3`) → dicatat `nickname`/`seedHex`/`kodePublik`/`dibuatPada`
  dari localStorage → hapus identitas dari perangkat → pulihkan pakai frasa
  8 kata yang sama → **localStorage yang baru identik byte-demi-byte**
  dengan sebelum dihapus. Dicek juga langsung ke Supabase lewat `curl`:
  baris di tabel `peti` cuma berisi sandi acak (base64), tidak ada satu kata
  pun dari nickname/kode yang terbaca. Baris uji sudah dihapus lagi
  (tabelnya kosong seperti semula). Riwayat pesan tidak perlu dicadangkan
  terpisah — begitu `kodePublik` + `seedHex` pulih, pesan lama di tabel
  `pesan` otomatis ketemu lagi (sudah terbukti dari desain Tahap 2).
- **SENGAJA BELUM DIKERJAKAN: ganti frasa.** Mengganti frasa dengan benar
  butuh frasa LAMA (untuk menghapus peti lama, supaya frasa lama betul-betul
  berhenti berlaku) — itu perlu layar tersendiri ("masukkan frasa lama,
  lalu buat frasa baru"), sengaja tidak dipaksakan sekarang supaya tidak
  setengah jadi. Kalau Beye ingin ini, tinggal minta.

### ⚠️ UTANG yang masih terbuka (diperbarui 30 Juli 2026)

1. **Sidik jari belum dibuktikan di perangkat sungguhan.** Ini utang paling
   atas. Semua bagian lain sudah diuji; menempelkan jari hanya bisa
   dibuktikan Beye. Lihat kotak "DI MANA KITA BERHENTI" di awal berkas.
2. **Aturan akses database (RLS) masih SANGAT LONGGAR** — siapa pun yang tahu
   alamat proyek bisa membaca & menulis baris. Isi pesan & isi peti tetap
   tidak terbaca (dikunci di sisi klien), tapi orang bisa membanjiri tabel
   atau menghapus profil. **Harus dikencangkan sebelum ada pengguna
   sungguhan.** Sengaja longgar selama uji coba karena belum ada sistem
   "siapa kamu" di sisi server.
3. **Pengalihan `mlschat.vercel.app` → `mlschat.yudi.biz.id`** belum dipasang
   (menunggu sidik jari terbukti). Bisa lewat `next.config` dengan pencocokan
   `host`, atau pengaturan domain di Vercel.
4. **Celah keamanan di komponen gambar bawaan Next.js** (`sharp`, 3 temuan
   tingkat tinggi). **SUDAH ADA sebelum pekerjaan 30 Jul**, bukan akibatnya.
   ⚠️ **JANGAN jalankan `npm audit fix --force`** — itu menurunkan Next.js ke
   versi 9.3.3 (tahun 2020) dan akan merusak seluruh aplikasi. Perlu diteliti
   terpisah. Sudah dilaporkan ke Beye 30 Jul, belum ditindaklanjuti.
5. **Sampah data uji di database:**
   - 1 baris peti MATI `1666a803…` (milik `S9BABDNJ`, kuncinya hilang
     selamanya) — **menunggu izin Beye untuk dihapus**.
   - 1 baris peti LAMA Jali `9421db02…` (berbasis frasa, tidak bisa dibuka
     versi sekarang) — semestinya tercabut otomatis begitu Beye memasang
     sidik jari; kalau tidak, hapus manual.
   - Sisa pesan uji di ruang `TEMANUJI~Z6PSMKGC`, `KUUTKUE7~TEMANUJI`,
     `S9BABDNJ~Z6PSMKGC` — boleh dihapus kapan saja.
6. **Penyambungan perangkat lintas ekosistem (QR)** — belum ada. Untuk
   sekarang perangkat kedua dalam ekosistem yang sama sudah tertangani
   otomatis oleh passkey; lintas ekosistem pakai berkas kunci. Masuk Tahap 3.
7. **Cabang `tutup-lubang-frasa-hilang` ditinggalkan** (Beye minta dibuang
   30 Jul). Belum dihapus — kalau mau bersih, hapus cabangnya.

### ✅ Utang yang sudah DITUTUP — jangan diungkit ulang

- **Rotasi kunci induk Supabase:** Beye menyatakan 25 Juli 2026, *"ini anda
  tidak perlu khawatir"*. Keputusannya. Jangan ditawarkan lagi kecuali Beye
  sendiri yang membuka.
- **Verifikasi parameter kripto:** SELESAI 25 Juli 2026 — lihat bagian
  "RISET KRIPTO SELESAI" di atas. Jangan diulang dari nol.
   Lihat [[wajib-riset-sebelum-koding]]. JANGAN menulis kode kripto Tahap 1
   sebelum ini beres.
