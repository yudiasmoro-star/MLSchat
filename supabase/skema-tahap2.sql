-- ============================================================
-- MLSchat — Tahap 2, bagian A: PIPA PESAN
-- Dijalankan sekali di Supabase (SQL Editor).
--
-- Yang dibangun di sini hanya "pipa"-nya: tempat menaruh pesan dan
-- cara pesan itu sampai ke lawan bicara secara langsung (realtime).
--
-- PENTING — BACA INI:
-- Kolom `isi` di tabel `pesan` dirancang sebagai WADAH BUTA. Server tidak
-- peduli apa isinya. Nanti, saat lapisan penguncian dipasang, isinya
-- berubah jadi sandi acak TANPA perlu mengubah tabel ini sama sekali.
-- Selama penguncian belum dipasang, isinya masih teks biasa dan
-- SIAPA PUN YANG PUNYA AKSES DATABASE BISA MEMBACANYA.
-- Karena itu tahap ini hanya untuk uji coba, bukan untuk obrolan sungguhan.
-- ============================================================

-- ---------- Siapa saja yang terdaftar ----------
-- Hanya menyimpan hal yang memang publik: kode pengenal dan nama panggilan.
-- Tidak ada nomor HP, tidak ada email. Kolom kunci_publik masih kosong,
-- baru terisi saat lapisan penguncian dipasang.

create table if not exists public.profil (
  kode_publik   text primary key,
  nickname      text not null,
  kunci_publik  text,
  dibuat_pada   timestamptz not null default now()
);

-- ---------- Pesan ----------
-- `ruang` = penanda percakapan, dibentuk dari dua kode yang diurutkan,
-- supaya kedua belah pihak selalu sampai di ruang yang sama.

create table if not exists public.pesan (
  id            bigint generated always as identity primary key,
  ruang         text not null,
  pengirim      text not null,
  isi           text not null,
  dikirim_pada  timestamptz not null default now()
);

create index if not exists pesan_ruang_waktu_idx
  on public.pesan (ruang, dikirim_pada);

-- ---------- Izin akses ----------
-- CATATAN JUJUR: aturan di bawah ini SANGAT LONGGAR — siapa pun yang tahu
-- alamat proyek ini bisa membaca dan menulis. Itu disengaja untuk tahap uji
-- coba, karena belum ada sistem "siapa kamu" di sisi server.
-- Nanti dikencangkan bersamaan dengan pemasangan penguncian pesan.

alter table public.profil enable row level security;
alter table public.pesan  enable row level security;

drop policy if exists "uji coba: profil boleh dibaca" on public.profil;
create policy "uji coba: profil boleh dibaca"
  on public.profil for select to anon, authenticated using (true);

drop policy if exists "uji coba: profil boleh ditulis" on public.profil;
create policy "uji coba: profil boleh ditulis"
  on public.profil for insert to anon, authenticated with check (true);

drop policy if exists "uji coba: profil boleh diperbarui" on public.profil;
create policy "uji coba: profil boleh diperbarui"
  on public.profil for update to anon, authenticated using (true) with check (true);

drop policy if exists "uji coba: pesan boleh dibaca" on public.pesan;
create policy "uji coba: pesan boleh dibaca"
  on public.pesan for select to anon, authenticated using (true);

drop policy if exists "uji coba: pesan boleh ditulis" on public.pesan;
create policy "uji coba: pesan boleh ditulis"
  on public.pesan for insert to anon, authenticated with check (true);

-- ---------- Hidupkan pengiriman langsung (realtime) ----------
-- Supaya pesan muncul di layar lawan bicara tanpa perlu memuat ulang halaman.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'pesan'
  ) then
    alter publication supabase_realtime add table public.pesan;
  end if;
end $$;
