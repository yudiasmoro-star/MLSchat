# Design Brief — Halaman Pembuka & Rasa MLSchat

Ditulis dari visi Beye (24 Juli 2026). Bahasa awam. Belum kode.
Ini panduan untuk dieksekusi saat kita mengerjakan tampilan.

---

## 1. Tujuan halaman pembuka

Orang awam yang pertama kali membuka MLSchat harus, dalam hitungan detik:

1. Paham **"ini apa sih?"** tanpa jargon.
2. Merasa **tenang soal privasi** — bukan lewat janji, tapi lewat bukti.
3. Menjawab keberatan **"chat kan sudah banyak, ngapain ini?"**
4. Tidak merasa ini **ribet** atau bikin **males**.

First impression = segalanya. Kalau detik pertama gagal, sisanya tidak dibaca.

---

## 2. Ketakutan yang harus dikalahkan (kata-kata Beye)

> "Kekhawatiran orang akan malas banget, ribet, dan merasa admin atau kita
> bisa membaca isi chat dan data."

Ini ketakutan **kepercayaan**, bukan ketakutan fitur. Tiga akar:
- "Ribet/males" → lawannya: kesederhanaan yang terlihat.
- "Admin bisa baca chatku" → lawannya: **bukti**, bukan klaim.
- "Dataku diambil" → lawannya: tidak minta nomor HP/email sejak awal.

---

## 3. PRINSIP JUJUR (bantahan penting)

**Tunjukkan, jangan cuma janji.**

Menulis "kami tidak bisa membaca chatmu" sebelum enkripsinya benar-benar ada
(Tahap 2) adalah janji kosong yang bisa jadi bumerang. First-impression
terkuat justru lahir SETELAH Tahap 2, saat kita bisa memperlihatkan langsung:
chat asli → berubah acak di mata server → utuh lagi di HP teman.

Konsekuensi rencana:
- **Sekarang (belum ada enkripsi):** boleh membangun rangka, rasa, pembukaan,
  dan animasi penjelas — TAPI klaim privasi ditulis jujur ("dirancang supaya…",
  bukan "sudah 100% aman sekarang").
- **Setelah Tahap 2:** pasang "bukti hidup" di pembuka (demo acak-mengacak) —
  inilah senjata kepercayaan sesungguhnya.

---

## 4. Ide animasi penjelas (bukan hiasan)

Satu animasi yang menjelaskan seluruh nilai jual:

> Gelembung chat "Hai, apa kabar?" diketik →
> saat melewati ikon server, hurufnya berubah jadi `x8#k2@9!…` →
> sampai di HP teman, utuh lagi jadi "Hai, apa kabar?".
> Label kecil di server: "yang dilihat server / admin".

Aturan: animasi harus **menjelaskan**, singkat, bisa dilewati, tidak norak,
tidak memperlambat. Kalau tidak menjelaskan sesuatu, jangan dipasang.

---

## 5. Positioning jujur vs aplikasi lain

Pembeda MLSchat yang benar-benar nyata:
- **Tanpa nomor HP** — bahkan Signal (yang gratis & sangat aman) tetap minta
  nomor HP. Ini pembeda paling nyata & paling mudah dirasakan orang awam.
- **Identitas milik sendiri, portabel** (frasa pemulihan).
- **Grup benar-benar terenkripsi (MLS)** — grup Telegram tidak.

Jujur: pembeda ini baru "menang" kalau benar-benar berfungsi. Jangan menjual
janji sebelum barangnya ada.

---

## 6. Arah rasa desain — KEPUTUSAN BEYE (belum dipilih)

"Jangan AI banget / jangan template generik membosankan." Ini soal selera,
dan seleranya milik Beye. Beberapa arah untuk dipilih nanti (boleh dicampur):

| Arah | Rasanya | Cocok kalau… |
|---|---|---|
| Hangat-Indonesia | Akrab, membumi, warna hangat | Mau terasa "punya kita", komunitas dekat |
| Tenang-berkelas | Bersih, lapang, sedikit warna, elegan | Mau terasa dewasa & tepercaya |
| Berani-muda | Kontras kuat, gerak, ekspresif | Target anak muda/komunitas kreatif |

 Diputuskan saat mulai kerja tampilan. Desain hebat = beberapa putaran bareng
Beye, bukan sekali jadi.

---

## 7. Batas jujur dari Claude

- Saya bisa menghasilkan desain yang bagus & punya sikap, tapi tidak akan
  menyombong "terbaik sedunia". Kualitas terbaik dicapai lewat iterasi + selera
  Beye sebagai penentu.
- Klaim apa pun di halaman harus benar. Tidak melebih-lebihkan.
