// Menyerahkan alamat Supabase + kunci PUBLIK ke browser.
//
// Kenapa lewat sini, bukan langsung ditanam di halaman?
// Supaya Beye tidak perlu menambah pengaturan baru di Vercel — kunci yang
// sudah ada di sana tinggal dipakai ulang.
//
// Kunci yang dikirim di sini memang DIRANCANG untuk publik (publishable key):
// ia hanya boleh melakukan apa yang diizinkan aturan database. Kunci rahasia
// (SUPABASE_SECRET_KEY) TIDAK PERNAH ikut ke browser.

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { siap: false, alasan: "Pengaturan Supabase belum terbaca di hosting." },
      { status: 503 }
    );
  }

  return NextResponse.json({ siap: true, url, key });
}
