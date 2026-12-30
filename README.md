# MLSchat

Aplikasi chat ringan & aman untuk teman dekat dan komunitas tertutup.

## Apa ini?

Aplikasi obrolan berbasis web (PWA — bisa dipasang di HP tanpa lewat Play Store /
App Store) dengan **enkripsi ujung-ke-ujung**: isi pesan hanya bisa dibaca oleh
pengirim dan penerima, bahkan pemilik server pun tidak bisa membacanya.

## Yang membedakan

- **Enkripsi grup pakai MLS** (Messaging Layer Security, standar resmi internet
  RFC 9420) — obrolan grup benar-benar terenkripsi, bukan cuma chat berdua.
  Dari sinilah nama **MLSchat** berasal.
- **Daftar tanpa nomor HP** — identitas berupa kunci digital milik sendiri,
  jadi tidak perlu menyerahkan nomor telepon ke siapa pun.
- **Pemulihan lewat frasa 6 kata** — ganti HP, HP hilang, HP rusak: cukup ketik
  frasa yang diingat, identitas dan riwayat chat kembali. Tanpa nomor, tanpa
  email, tanpa perangkat lama.

## Teknologi

| Bagian | Dipakai |
|---|---|
| Tampilan (frontend) | PWA, di-hosting di Vercel |
| Data & realtime | Supabase (database, pesan langsung, autentikasi) |
| Kode | GitHub (akun `yudiasmoro-star`, repo publik) |

## Dokumen

- [RANCANGAN-FINAL-V1.md](RANCANGAN-FINAL-V1.md) — rancangan lengkap: fitur,
  alur pengguna, tahapan pengerjaan, keputusan yang sudah dikunci.
- [CLAUDE.md](CLAUDE.md) — konteks & aturan kerja, dibaca otomatis oleh Claude
  setiap kali bekerja di folder ini.

## Status

Tahap 2 selesai: pesan berdua terenkripsi ujung-ke-ujung dan terbukti antara dua pihak sungguhan. Live di https://mlschat.vercel.app — masih v0.1, dipakai untuk pengujian terbatas.

## Lisensi

MIT — bebas dipakai, disalin, dan diubah, termasuk untuk keperluan komersial, asalkan mencantumkan pemberitahuan hak cipta dan lisensi ini. Lihat berkas LICENSE.
