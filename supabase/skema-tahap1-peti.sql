-- ============================================================
-- MLSchat — Tahap 1: PETI PEMULIHAN
-- Dijalankan sekali di Supabase (SQL Editor), sama seperti skema-tahap2.sql.
--
-- Tabel ini menyimpan identitas (nickname + kunci rahasia + kode publik)
-- dalam bentuk TERKUNCI, supaya bisa dipanggil kembali lewat frasa pemulihan
-- di HP lain. `id` di sini BUKAN nama akun — ia adalah hasil turunan
-- kriptografis dari frasa (Argon2id + HKDF), jadi baris mana pun tidak bisa
-- ditemukan tanpa tahu frasanya. Kolom `data` isinya sandi acak; server
-- tidak pernah melihat identitas aslinya.
-- ============================================================

create table if not exists public.peti (
  id               text primary key,
  nonce            text not null,
  data             text not null,
  diperbarui_pada  timestamptz not null default now()
);

-- ---------- Izin akses ----------
-- Sama seperti tabel lain di tahap uji coba: LONGGAR secara aturan, tapi
-- amannya bukan dari RLS — amannya dari `id` yang mustahil ditebak tanpa
-- tahu frasa (turunan Argon2id dari frasa 88-bit). Siapa pun yang bisa
-- menulis baris acak di sini tidak mendapat apa-apa tanpa frasanya.

alter table public.peti enable row level security;

drop policy if exists "uji coba: peti boleh dibaca" on public.peti;
create policy "uji coba: peti boleh dibaca"
  on public.peti for select to anon, authenticated using (true);

drop policy if exists "uji coba: peti boleh ditulis" on public.peti;
create policy "uji coba: peti boleh ditulis"
  on public.peti for insert to anon, authenticated with check (true);

drop policy if exists "uji coba: peti boleh diperbarui" on public.peti;
create policy "uji coba: peti boleh diperbarui"
  on public.peti for update to anon, authenticated using (true) with check (true);

drop policy if exists "uji coba: peti boleh dihapus" on public.peti;
create policy "uji coba: peti boleh dihapus"
  on public.peti for delete to anon, authenticated using (true);
