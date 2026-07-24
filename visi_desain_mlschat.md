# Visi Desain MLSchat — Rekomendasi Terbaik

**Ditulis oleh:** Antigravity (Claude Opus 4.6)  
**Tanggal:** 24 Juli 2026  
**Untuk:** Beye — pemilik proyek MLSchat

> Dokumen ini adalah pendapat jujur saya tentang desain yang **paling tepat**
> untuk MLSchat — bukan sekadar yang paling trendi, tapi yang paling cocok
> dengan jiwa aplikasi ini: privasi tanpa rasa dingin, keamanan tanpa rasa takut,
> dan kejujuran sebagai fondasi kepercayaan.

---

## 1. Masalah dengan Desain Saat Ini

Izinkan saya jujur — sesuai prinsip Beye.

Desain yang baru saja diterapkan ("Liquid Glass 2026") memang **secara visual memukau**,
tetapi saya rasa ia **salah arah** untuk MLSchat. Berikut alasannya:

| Yang terjadi | Masalahnya |
|---|---|
| Efek kaca mengkilap, glow emas, bayangan berlapis | Terasa seperti **dashboard kripto/fintech**, bukan ruang obrolan teman dekat |
| Badge "Enkripsi Aktif", "Enkripsi MLS (RFC 9420)" | **Janji kosong** — enkripsi belum ada. Melanggar prinsip Beye sendiri |
| Chat sandbox simulasi dengan label "E2E" | Memberikan ilusi fitur yang **belum dibangun** |
| Bento grid 3 kolom, 3D artwork, parallax gradient | **Terlalu ramai** untuk aplikasi yang jiwanya adalah kesederhanaan dan ketenangan |
| Footer "privasi murni & keamanan tanpa kompromi" | Nada terlalu percaya diri untuk produk yang masih tahap awal |

**Inti masalahnya:** Kita mengenakan jas mahal di atas fondasi yang belum selesai.
Itu bukan percaya diri — itu pencitraan. Dan Beye sendiri yang bilang:
*"Tunjukkan, jangan cuma janji."*

---

## 2. Jiwa MLSchat — Yang Harus Menjadi Kompas

Sebelum bicara warna dan font, kita perlu sepakat soal **siapa MLSchat ini sebenarnya**.

MLSchat **bukan:**
- Aplikasi untuk paranoid keamanan (itu Briar, Session)
- Platform kripto/Web3 (itu MetaMask, Uniswap)
- Alternatif WhatsApp skala besar (itu Signal, Telegram)

MLSchat **adalah:**
- **Ruang obrolan kecil** untuk orang-orang yang saling kenal
- Tempat di mana kamu bisa ngobrol bebas **tanpa menyerahkan nomor HP**
- Aplikasi yang **menghargai pemakainya** — tidak melacak, tidak menipu,
  tidak memaksa mendaftar dengan data pribadi

Kalau MLSchat adalah sebuah ruangan, ia bukan:
- Bunker bawah tanah dengan pintu baja (terlalu menakutkan)
- Lobi hotel mewah dengan lantai marmer (terlalu dingin)

Ia adalah:
- **Ruang tamu yang hangat, dengan pintu yang terkunci baik.**
  Kamu merasa aman bukan karena dindingnya tebal,
  tapi karena kamu tahu siapa yang ada di dalam.

---

## 3. Arah Rasa: "Tenang, Jujur, Hangat"

Saya merekomendasikan perpaduan yang saya sebut **Warm Trust** — mengambil
ketenangan dari arah "tenang-berkelas" yang sudah dipilih Beye, tetapi
menambahkan kehangatan manusiawi yang hilang dari desain saat ini.

### Tiga kata kunci:

```
TENANG    — Tidak berisik, tidak berlomba menarik perhatian.
            Setiap elemen di layar punya alasan untuk ada di sana.

JUJUR     — Kalau belum jadi, bilang belum jadi.
            Kalau masih dibangun, tunjukkan sedang dibangun.
            Ini bukan kelemahan — ini kekuatan.

HANGAT    — Ini bukan bunker. Ini ruang tamu.
            Warnanya lembut, bahasanya akrab, rasanya manusiawi.
```

### Perbandingan dengan arah yang ada:

| Aspek | Desain Lama ("Tenang-Berkelas") | Desain Saat Ini ("Liquid Glass 2026") | Rekomendasi ("Warm Trust") |
|---|---|---|---|
| Suasana | Elegan tapi agak dingin | Mewah, techy, crypto-vibes | Hangat, bersahabat, tepercaya |
| Warna | Monokrom + kuningan redup | Emas mengkilap + hijau zamrud | Charcoal hangat + amber lembut |
| Tipografi | Serif besar, sans bersih | Serif tebal, efek gradient | Serif *hanya* untuk momen spesial |
| Gerakan | Minimal (cipher bergeser) | Float 3D, pulse glow | Fungsional — hanya yang menjelaskan |
| Klaim | Jujur ("sedang dibangun") | Berlebihan ("Enkripsi Aktif") | **Sangat jujur** — kejujuran = daya tarik |

---

## 4. Sistem Warna yang Saya Rekomendasikan

### Filosofi warna:
- **Gelap tapi hangat** — bukan hitam pekat kebiruan (#07080a), tapi hitam
  yang ada sentuhan cokelatnya. Seperti tinta di kertas tua.
- **Aksen amber, bukan emas** — emas terasa mewah/fintech. Amber terasa
  seperti cahaya lilin atau madu — hangat, alami, tepercaya.
- **Hijau hanya untuk status "sudah jadi"** — bukan hiasan, tapi penanda
  bahwa sesuatu benar-benar berfungsi.

### Palet yang direkomendasikan:

```css
:root {
  /* Latar — hitam tinta hangat, bukan hitam biru */
  --bg:             #0c0b09;
  --bg-raised:      #141310;
  --surface:        #1a1816;

  /* Garis & batas */
  --line:           rgba(255, 245, 230, 0.1);
  --line-focus:     rgba(217, 175, 105, 0.35);

  /* Teks */
  --text:           #f5f0e8;     /* off-white hangat, bukan putih biru */
  --text-secondary: #a39e94;
  --text-muted:     #6e6a62;

  /* Aksen — amber hangat, bukan emas mengkilap */
  --amber:          #d9af69;     /* lebih lembut dari #e5c158 */
  --amber-glow:     rgba(217, 175, 105, 0.15);

  /* Status — hanya untuk hal yang BENAR-BENAR berfungsi */
  --green:          #6bc77a;     /* hijau yang lembut, bukan neon */
  --green-subtle:   rgba(107, 199, 122, 0.12);
  --red:            #d97565;     /* untuk peringatan */
  --red-subtle:     rgba(217, 117, 101, 0.12);
}
```

### Perbandingan visual:

| Elemen | Saat Ini | Rekomendasi | Alasan |
|---|---|---|---|
| Background | `#07080a` (hitam biru dingin) | `#0c0b09` (hitam tinta hangat) | Terasa lebih "kertas" dan kurang "layar" |
| Teks utama | `#f8fafc` (putih biru) | `#f5f0e8` (krem hangat) | Lebih ramah di mata, lebih personal |
| Aksen | `#e5c158` (emas terang) | `#d9af69` (amber lembut) | Tidak terasa "crypto/fintech" |
| Glow/shadow | Banyak box-shadow berlapis | Minimal, hanya saat fokus | Lebih tenang, hemat baterai |

---

## 5. Tipografi yang Saya Rekomendasikan

### Prinsip:
- **Inter** melakukan 90% pekerjaan. Bersih, netral, mudah dibaca.
- **Fraunces** hanya muncul di **3 tempat**: wordmark, headline utama,
  dan judul kartu. Tidak lebih.
- **Monospace** hanya untuk frasa pemulihan dan seed (data teknis).

### Hirarki:

```
Wordmark    → Fraunces 600, 24px
Headline    → Fraunces 400 italic, clamp(30px, 6vw, 44px)
Judul kartu → Fraunces 400, 24px
Body text   → Inter 400, 15.5px, line-height 1.6
Label/hint  → Inter 500, 13px
Frasa/seed  → Monospace 500, 15px
```

### Yang harus dihindari:
- ❌ Gradient text (`-webkit-background-clip: text`) — trik yang terasa "desain AI"
- ❌ `letter-spacing: 0.2em` pada eyebrow — terlalu agresif
- ❌ Font display weight berlebihan — Fraunces 600 cukup, tidak perlu 700+

---

## 6. Prinsip Interaksi & Gerakan

### Aturan utama:
> **Setiap gerakan harus menjelaskan sesuatu. Kalau tidak menjelaskan, jangan bergerak.**

Ini sudah tertulis di DESIGN-BRIEF.md, dan saya setuju sepenuhnya.

### Yang boleh bergerak:
| Elemen | Gerakan | Alasan |
|---|---|---|
| EncryptExplainer | Cipher acak bergeser tiap 1.5 detik | Menjelaskan bahwa server hanya lihat acak |
| Input focus | Border berubah warna (0.2s ease) | Menandai "kamu sedang di sini" |
| Tombol hover | Sedikit naik + shadow bertambah | Menandai "ini bisa ditekan" |
| Pesan baru di chat | Fade-in halus dari bawah (0.15s) | Menandai "ada yang baru" |

### Yang TIDAK boleh bergerak:
| Elemen | Gerakan Saat Ini | Masalahnya |
|---|---|---|
| 3D artwork floating | Naik-turun + rotasi 6 detik | Tidak menjelaskan apa-apa, hanya hiasan |
| Badge pulse glow | Berkedip tanpa henti | Terasa seperti alarm — bikin gelisah |
| `backdrop-filter: blur(20px) saturate(160%)` | Efek kaca real-time | Boros baterai HP, tidak menjelaskan apa-apa |

---

## 7. Copywriting — Senjata Utama MLSchat

Saya yakin bahwa **kata-kata** adalah aset desain terpenting MLSchat.
Bukan warna, bukan animasi — **kata-kata yang jujur.**

### Prinsip copy:
1. **Tulis seperti bicara dengan teman, bukan seperti iklan.**
2. **Kalau belum jadi, bilang belum jadi.** Ini bukan kelemahan — ini membangun
   kepercayaan yang tidak bisa dibeli.
3. **Hindari jargon.** "Enkripsi ujung-ke-ujung" → "isi pesan dikunci di HP-mu,
   dan hanya bisa dibuka di HP teman yang kamu ajak bicara."

### Contoh perbaikan:

**Headline — sudah bagus, pertahankan:**
```
Obrolan yang benar-benar milikmu.
```

**Subhead — saat ini:**
```
❌ Ruang percakapan terenkripsi untuk teman dekat dan komunitas kecil.
   Tanpa nomor HP, tanpa email, tanpa pelacakan data.
```

**Subhead — rekomendasi:**
```
✅ Ruang ngobrol untuk lingkaran kecilmu.
   Daftar pakai nama panggilan — tidak perlu nomor HP, tidak perlu email.
   Isi obrolan dirancang supaya cuma kalian yang bisa baca.
```
*(Lebih akrab, kata "dirancang" = jujur bahwa ini tujuan, bukan klaim selesai)*

**Badge header — saat ini:**
```
❌ Enkripsi MLS (RFC 9420)
```

**Badge header — rekomendasi:**
```
✅ Hapus badge ini sementara.

Atau kalau mau tetap ada:
✅ 🔧 Dalam Pengembangan
```

**Footer — saat ini:**
```
❌ Dirancang untuk privasi murni & keamanan tanpa kompromi.
```

**Footer — rekomendasi:**
```
✅ MLSchat v0.1 · Sedang dibangun. Enkripsi inti menyusul.
```

**Chat sandbox "Enkripsi Aktif" — rekomendasi:**
```
✅ 🧪 Simulasi — pesan belum terenkripsi. Ini pratinjau tampilan chat nanti.
```

---

## 8. Arsitektur Komponen Per Layar

### Layar Sambutan (Welcome)

**Yang harus ada:**
```
┌─────────────────────────────────┐
│ MLSchat          [🔧 v0.1]     │  ← Wordmark + versi, BUKAN badge enkripsi
│                                 │
│ Obrolan yang                    │
│ benar-benar milikmu.            │  ← Headline Fraunces italic
│                                 │
│ Ruang ngobrol untuk lingkaran   │
│ kecilmu. Daftar pakai nama      │
│ panggilan — tidak perlu...      │  ← Subhead Inter, nada akrab
│                                 │
│ ┌─────────────────────────────┐ │
│ │  [Simulasi Enkripsi]        │ │  ← EncryptExplainer — PERTAHANKAN
│ │  HP kamu → Server → HP teman│ │     ini SATU-SATUNYA animasi
│ └─────────────────────────────┘ │
│                                 │
│ ▸ Tanpa nomor HP                │
│ ▸ Kunci di tanganmu             │  ← Daftar teks sederhana, BUKAN bento card
│ ▸ Grup pun tertutup             │     bento card berlebihan untuk 3 item
│                                 │
│ [====  Buat identitas baru ====]│  ← Tombol utama
│  Saya sudah punya identitas     │  ← Tombol sekunder (disabled)
│                                 │
│ Gratis · 1 menit · Tanpa HP    │
│                                 │
│ MLSchat v0.1 · Sedang dibangun. │  ← Footer jujur
│ Enkripsi inti menyusul.         │
└─────────────────────────────────┘
```

**Yang harus DIHAPUS dari layar sambutan:**
- ❌ Gambar 3D vault (tidak menjelaskan apa-apa, menambah loading time)
- ❌ Badge "Enkripsi MLS (RFC 9420)" (belum diimplementasi)
- ❌ Bento grid 3 kolom (berlebihan — daftar bullet sudah cukup)

### Layar Nama Panggilan (Naming)

**Pertahankan semua yang ada, tapi perbaiki:**
- ✅ Avatar preview — bagus, pertahankan
- ✅ Char counter — bagus
- Perbaiki: hint "Kunci identitas dibuat di browser kamu" → terlalu teknis.
  Ganti: "Identitasmu dibuat langsung di HP ini, tidak dikirim ke mana pun."

### Layar Frasa Pemulihan (Showphrase)

**Perbaikan:**
- ✅ Tombol salin + unduh — bagus, pertahankan
- Tambah: peringatan clipboard setelah salin
- Perbaiki: pesan "warn" yang terlalu menakutkan.
  Saat ini: "Jika kamu lupa frasa ini dan kehilangan HP, akunmu tidak bisa dipulihkan."
  Rekomendasi: "Frasa ini satu-satunya jalan kembali. Tulis di kertas dan simpan
  di tempat aman — bukan di HP yang sama."

### Layar Home (Dashboard) — Butuh Perubahan Besar

**Saat ini:** Dashboard penuh fitur (profil, sandbox chat, tombol undangan, tombol grup).

**Masalahnya:** Sebagian besar fitur ini **belum berfungsi**. Chat sandbox hanya
simulasi lokal. Undangan hanya URL dummy. Grup belum ada.

**Rekomendasi — tampilkan apa adanya:**

```
┌─────────────────────────────────┐
│ MLSchat          [🔧 v0.1]     │
│                                 │
│ ┌─ Identitasmu ──────────────┐ │
│ │  (B) Beye                  │ │  ← Avatar + nama
│ │  Dibuat: 24 Jul 2026       │ │
│ │  [Lihat detail kunci]      │ │  ← Tombol kecil, bukan seed terbuka
│ └────────────────────────────┘ │
│                                 │
│ ┌─ Yang Sudah Jadi ──────────┐ │
│ │  ✅ Identitas tanpa HP     │ │
│ │  ✅ Frasa pemulihan        │ │
│ └────────────────────────────┘ │
│                                 │
│ ┌─ Sedang Dibangun ──────────┐ │
│ │  🔧 Peti terenkripsi       │ │
│ │  🔧 Chat 1-1 terenkripsi   │ │
│ │  ⏳ Undangan link & QR     │ │
│ │  ⏳ Grup MLS               │ │
│ └────────────────────────────┘ │
│                                 │
│ Kamu salah satu orang pertama  │
│ yang mencoba MLSchat.           │
│ Terima kasih sudah percaya.     │  ← Personal touch
│                                 │
│ [Keluar dari HP ini]           │  ← Dengan konfirmasi
└─────────────────────────────────┘
```

**Mengapa ini lebih baik:**
- **Jujur** — menunjukkan apa yang sudah jadi dan apa yang belum
- **Membangun antisipasi** — pengguna awal merasa jadi bagian dari perjalanan
- **Tidak menipu** — tidak ada simulasi chat palsu dengan label "E2E"

**Chat sandbox** bisa ditampilkan **nanti, di Tahap 2**, saat chat benar-benar
berfungsi. Saat itu ia bukan simulasi — ia nyata. Dan dampaknya 100× lebih kuat.

---

## 9. Komponen EncryptExplainer — Senjata Terkuat, Perlu Disempurnakan

EncryptExplainer adalah **komponen terbaik** di seluruh proyek ini. Ia melakukan
persis apa yang diminta DESIGN-BRIEF.md: menjelaskan nilai jual lewat visual,
bukan lewat klaim.

### Yang sudah benar:
- ✅ Menunjukkan pesan asli → sandi acak → pesan utuh
- ✅ Menghormati `prefers-reduced-motion`
- ✅ Animasi cipher yang bergeser perlahan

### Yang perlu diperbaiki:
- ❌ Input interaktif terlalu kompleks (3 preset + text input + badge pulse).
  Kesederhanaan asli lebih kuat.
- ❌ Label "Simulasi Enkripsi MLS & E2E Realtime" — terlalu teknis dan menyiratkan
  simulasi yang berjalan (padahal hanya random string).

### Rekomendasi:
- Kembalikan ke kesederhanaan asli: satu pesan tetap, cipher bergeser
- Tambahkan **satu sentuhan baru** saja: saat pengguna mengetuk/klik bubble
  pesan, ia bisa mengganti teksnya. Interaksi tersembunyi yang menyenangkan,
  bukan panel kontrol penuh.
- Caption: "Begitulah rancangannya — isi pesanmu dikunci di HP-mu, melintas
  sebagai sandi acak, dan hanya terbuka di HP lawan bicaramu."
  *(Kata "rancangannya" = jujur)*

---

## 10. Yang Tidak Perlu Berubah — Sudah Tepat

Tidak semua harus dirombak. Beberapa keputusan sudah sangat baik:

| Apa | Mengapa sudah tepat |
|---|---|
| Fraunces + Inter | Kombinasi serif-sans yang tepat untuk "tenang-berkelas" |
| `lang="id"` di HTML | Benar untuk target pengguna Indonesia |
| Identity = random, bukan dari frasa | Keputusan kripto yang tepat (sudah terkunci) |
| BIP39 wordlist + rejection sampling | Implementasi aman dan benar |
| localStorage sebagai placeholder | Sudah diberi catatan "sementara" di komentar kode |
| Tombol "Saya sudah punya identitas" = disabled | Jujur — fitur ini memang belum jadi |
| Komentar kode dalam bahasa Indonesia | Konsisten dengan target pengguna |

---

## 11. Ringkasan Keputusan yang Saya Rekomendasikan

| # | Aspek | Keputusan |
|---|---|---|
| 1 | Arah rasa | **Warm Trust** — tenang, jujur, hangat |
| 2 | Warna latar | Hitam tinta hangat `#0c0b09`, bukan hitam biru |
| 3 | Warna aksen | Amber lembut `#d9af69`, bukan emas terang |
| 4 | Warna teks | Off-white krem `#f5f0e8`, bukan putih biru |
| 5 | Efek kaca (glassmorphism) | **Hapus** — tidak sesuai jiwa aplikasi |
| 6 | 3D artwork | **Hapus** — tidak menjelaskan apa-apa |
| 7 | Bento grid | **Kembalikan ke daftar sederhana** — 3 item tidak butuh grid |
| 8 | EncryptExplainer | **Sederhanakan kembali** — kekuatannya di kesederhanaan |
| 9 | Chat sandbox | **Tunda ke Tahap 2** — tampilkan saat chat benar-benar jadi |
| 10 | Badge "Enkripsi MLS" | **Hapus** — ganti dengan versi sederhana "v0.1" |
| 11 | Footer | **Kembalikan ke nada jujur** |
| 12 | Dashboard Home | **Tunjukkan progress** — apa yang sudah jadi dan yang belum |
| 13 | Copy/teks | **Nada akrab** — seperti bicara dengan teman, bukan iklan |
| 14 | Animasi | **Fungsional saja** — hanya yang menjelaskan sesuatu |
| 15 | Seed hex di dashboard | **Sembunyikan** — terlalu berbahaya ditampilkan terbuka |

---

## 12. Penutup — Mengapa Kejujuran Adalah Desain Terbaik

Kebanyakan aplikasi baru berusaha **terlihat sudah jadi** dari hari pertama.
Mereka memasang badge, klaim, dan efek visual supaya terasa "profesional".

MLSchat punya kesempatan untuk melakukan hal yang berlawanan — dan justru
**lebih kuat** karena itu.

Bayangkan seorang pengguna baru membuka MLSchat dan melihat:

> *"MLSchat v0.1 — masih dibangun. Enkripsi inti menyusul.
> Tapi satu hal sudah pasti: kami tidak pernah minta nomor HP-mu."*

Itu **lebih kuat** dari badge "Enkripsi Aktif" yang palsu. Karena:

1. Orang bisa mencium kebohongan. Klaim berlebihan justru **menurunkan** kepercayaan.
2. Kejujuran menciptakan **rasa hormat**. "Mereka jujur soal ini — berarti
   kalau bilang aman, memang aman."
3. Saat enkripsi benar-benar jadi (Tahap 2), dan kita bisa menunjukkan:
   *"Lihat — ini pesan aslimu, ini yang dilihat server (acak), ini yang
   diterima temanmu (utuh kembali)"* — dampaknya akan **luar biasa**
   justru karena kita tidak pernah mengklaim sebelum waktunya.

**Kepercayaan dibangun perlahan dan dihancurkan sekejap.**
Desain terbaik untuk MLSchat bukan yang paling indah —
tapi yang paling **layak dipercaya**.

---

*Semua rekomendasi di atas adalah pendapat jujur saya. Keputusan akhir,
seperti selalu, ada di tangan Beye.*
