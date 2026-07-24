# Rancangan Final v1 — MLSchat

Dokumen ini ditulis dalam bahasa awam. Belum ada kode di sini.
Tanggal: 24 Juli 2026

---

## 1. Satu kalimat

**MLSchat** adalah aplikasi obrolan berbasis web yang bisa dipasang di HP tanpa
lewat Play Store, di mana isi percakapan hanya bisa dibaca oleh yang mengobrol —
dan kamu bisa mendaftar **tanpa menyerahkan nomor HP**.

---

## 2. Isi versi pertama (v1)

Yang MASUK:

| # | Fitur | Untuk apa |
|---|---|---|
| 1 | Daftar & masuk tanpa nomor HP | Pembeda utama. Identitas berupa kunci digital di HP-mu sendiri |
| 2 | Chat berdua (1-1), terenkripsi | Inti aplikasi |
| 3 | Chat grup, terenkripsi (MLS) | Pembeda: grup Telegram tidak terenkripsi, grup kita iya |
| 4 | Kirim teks, foto, dan berkas | Kebutuhan dasar |
| 5 | Status terkirim / dibaca / sedang mengetik | Supaya terasa "hidup" seperti WhatsApp |
| 6 | Undang teman lewat link atau QR | Pengganti "cari kontak dari nomor HP" |
| 7 | Bisa dipasang di layar HP (PWA) | Terasa seperti aplikasi asli, tanpa unduh APK |

Yang DITUNDA (sengaja, supaya v1 cepat jadi):

- Telepon suara & video
- Pesan yang menghilang otomatis
- Notifikasi mulus di iPhone (di Android sudah bisa; iPhone memang terbatas)
- Skala ribuan pengguna bersamaan (paket gratis kuat sampai ~200 orang online)

---

## 3. Perjalanan pengguna

### A. Orang baru mendaftar (tanpa nomor HP)

1. Buka alamat web MLSchat di HP.
2. Layar sambutan: **"Buat identitas baru"**.
3. Isi **nama panggilan** saja (contoh: "Beye"). Tidak ada kolom nomor HP,
   tidak ada kolom email.
4. Di balik layar, HP membuat sepasang **kunci digital**: satu kunci gembok
   (dibagikan) dan satu kunci pembuka (tidak pernah keluar dari HP).
5. Aplikasi **membuatkan frasa pemulihan 6 kata acak**
   (contoh: `pagi-lumbung-kerikil-oval-tenda-jauh`) dan meminta menyimpannya.
   Frasa ini **dibuatkan aplikasi, bukan dikarang pengguna** — supaya tidak
   bisa ditebak. Frasa ini **tidak pernah dikirim ke server**.
6. Ditawari mengunduh **berkas kunci cadangan** (opsional, boleh dilewati) —
   supaya ada dua jalan pulang, bukan satu.
7. Selesai. Masuk ke daftar obrolan (masih kosong).

### B. Menambah teman

1. Ketuk tombol **"Undang teman"**.
2. Muncul **QR code** dan **link** yang bisa disalin.
3. Kirim link itu lewat WhatsApp / mana saja.
4. Teman membuka link → langsung diarahkan mendaftar (alur A) →
   otomatis tersambung sebagai teman.
5. Link berlaku terbatas (misal 24 jam atau sekali pakai), demi keamanan.

### C. Mengobrol

1. Ketuk nama teman → layar obrolan.
2. Ketik pesan → kirim.
3. Sebelum keluar dari HP, pesan **dikunci** dengan kunci gembok si penerima.
   Server hanya melihat "gumpalan acak" — tidak bisa membaca isinya.
4. Di HP teman, pesan dibuka kembali dan tampil.
5. Muncul tanda **terkirim → dibaca**, dan **"sedang mengetik…"** saat mengetik.

### D. Ganti HP / HP hilang (pemulihan)

1. Buka MLSchat di perangkat mana pun → **"Saya sudah punya identitas"**.
2. Ketik **frasa 6 kata** (atau unggah berkas kunci cadangan).
3. Aplikasi mengambil **peti terkunci** milikmu dari server dan membukanya
   di perangkat itu — bukan di server.
4. Identitas, daftar teman, dan riwayat chat kembali seperti semula.
5. Tanpa nomor HP, tanpa email, tanpa perangkat lama.

### E. Membuat grup

1. Ketuk **"Grup baru"** → pilih beberapa teman → beri nama grup.
2. Aplikasi membuat **kunci bersama grup** dengan cara MLS.
3. Semua anggota bisa membaca; server tetap tidak bisa.
4. Saat ada anggota keluar, kunci grup otomatis diganti — orang yang sudah
   keluar tidak bisa membaca pesan baru.

---

## 4. Urutan pengerjaan

Prinsip: **setiap tahap harus menghasilkan sesuatu yang bisa kamu buka dan
lihat sendiri di HP.** Tidak ada tahap yang "cuma di belakang layar".

| Tahap | Yang dikerjakan | Bukti nyata yang kamu lihat |
|---|---|---|
| **0** | Gudang kode + hosting online + database | Alamat web milikmu sudah bisa dibuka dari HP (masih halaman kosong bertuliskan "MLSchat") |
| **1** | Daftar & masuk tanpa nomor HP + **peti pemulihan** (lihat bagian 6) | Kamu daftar di HP, lalu buka di laptop pakai frasa 6 kata — identitasmu ikut pindah |
| **2** | Chat berdua terenkripsi | Dua HP saling kirim pesan. Saya tunjukkan juga isi database-nya: berupa acak, tidak terbaca |
| **3** | Undangan link & QR + daftar teman | Kamu undang teman betulan, dia bisa gabung dan mengobrol |
| **4** | Grup terenkripsi (MLS) | Grup berisi 3+ orang berjalan normal |
| **5** | Foto, berkas, status terkirim/dibaca/mengetik | Terasa mirip WhatsApp |
| **6** | Pemasangan di layar HP (PWA) + rapikan tampilan | Ikon MLSchat nongkrong di layar HP-mu |

Tahap 2 adalah **tahap terpenting**. Kalau tahap itu berhasil, sisanya
adalah pengembangan, bukan pertaruhan.

---

## 5. Yang dikerjakan paling dulu

**Tahap 0**, dan hasilnya satu: *alamat web milikmu bisa dibuka dari HP.*

Isinya masih polos, tapi artinya besar — berarti rantai
kode → hosting → database sudah tersambung dan bekerja. Semua tahap
berikutnya tinggal menumpuk di atas fondasi itu.

---

## 6. Identitas & pemulihan — KEPUTUSAN TERKUNCI (24 Juli 2026)

Prinsip yang diminta Beye:

> Tidak bergantung pada apa pun (HP maupun nomor). Cukup **sesuatu yang mereka
> ingat**. Tidak ada yang hilang — kecuali yang hilang dari kepala mereka sendiri.

### Cara kerjanya: "peti terkunci"

1. HP membuat **kunci digital acak** (kuat, bukan karangan manusia).
2. Kunci itu **+ riwayat chat** dimasukkan ke sebuah **peti**.
3. Peti dikunci dengan gembok yang hanya bisa dibuka oleh **frasa 6 kata**
   milik pengguna. Frasa itu **tidak pernah keluar dari HP**.
4. Peti dititipkan di server kita. Bagi kita isinya **gumpalan acak** —
   kita menyimpan petinya, tapi tidak punya kuncinya.
5. Pindah perangkat = ketik frasa = peti terbuka di perangkat baru.

**Penting:** kunci identitas **TIDAK** diturunkan langsung dari frasa. Kalau
begitu, frasa tidak akan pernah bisa diganti seumur hidup (ganti frasa =
ganti identitas). Dengan cara peti, frasa bisa diganti kapan saja tanpa
kehilangan apa pun — cukup peti dikunci ulang.

### Keputusan yang dikunci

| Hal | Keputusan |
|---|---|
| Identitas | Kunci acak dari perangkat, **bukan** turunan dari frasa |
| Pemulihan utama | **Frasa 6 kata acak yang dibuatkan aplikasi** (bukan karangan pengguna) |
| Cadangan kedua | Berkas kunci yang bisa diunduh — opsional, boleh dilewati |
| Riwayat teks | Ikut ke peti di server (terkunci) |
| Foto & video | Ikut, tapi dibatasi umurnya (mis. 30 hari) karena ruang gratis terbatas |
| Frasa bisa diganti? | Ya, kapan saja, tanpa kehilangan riwayat |

### Konsekuensi yang diterima secara sadar

1. **Kekuatan sistem = kekuatan frasa.** Karena itu frasa dibuatkan aplikasi,
   bukan dikarang pengguna.
2. **Lupa frasa DAN kehilangan berkas cadangan = hilang permanen.** Tidak bisa
   dihindari; kita memang sengaja tidak memegang apa pun tentang pengguna.
3. **Siapa pun yang tahu frasa bisa membaca seluruh riwayat** — termasuk jika
   pengguna dipaksa menyebutkannya. Sifat "pesan lama terkubur selamanya"
   berkurang. WhatsApp dengan cadangan terenkripsi punya kelemahan sama.
4. **Ruang gratis terbatas** (DB 500 MB, berkas 1 GB) — karena itu media
   dibatasi umurnya.

### Yang masih harus diverifikasi sebelum menulis kode

Angka teknis penguncian (jenis & kekuatan fungsi pengunci frasa, pembatasan
percobaan tebak) **belum diverifikasi** — alat pencarian sedang error saat
rancangan ini dibuat. Wajib dicek ke sumber resmi sebelum Tahap 1 dikerjakan.

---

## 7. Keputusan yang masih menunggu Beye

| # | Pertanyaan | Catatan |
|---|---|---|
| 1 | Login akun GitHub `yudiasmoro-star` | Sudah diputuskan, tinggal Beye menjalankan `gh auth login` (tertunda) |
| 2 | Akun Vercel & Supabase | Dibuat saat Tahap 0, bisa lewat "Sign in with GitHub" |

Nama sudah final: **MLSchat** (diputuskan 24 Juli 2026, menggantikan nama kerja
"Bincang" / "Bincang-Bincang").

---

## 8. Batasan yang sudah diverifikasi

- **Vercel (gratis):** 100 GB lalu lintas/bulan. Tidak bisa menahan koneksi
  langsung — itu sebabnya kita pakai Supabase untuk pesan realtime.
- **Supabase (gratis):** database 500 MB, penyimpanan berkas 1 GB,
  **200 orang online bersamaan**, 100 pesan/detik, proyek "tidur" kalau
  1 minggu tidak dipakai.
- **Kesimpulan:** cukup untuk komunitas kecil–menengah. Lewat dari itu perlu
  naik ke paket berbayar.
