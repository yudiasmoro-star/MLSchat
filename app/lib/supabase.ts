// Penghubung ke Supabase dari sisi browser.
//
// Pengaturannya diambil sekali dari /api/konfigurasi, lalu disimpan di memori
// selama halaman terbuka. Kalau pengaturan belum ada, fungsi ini melempar
// pesan yang bisa ditampilkan apa adanya ke pengguna.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let klien: SupabaseClient | null = null;
let sedangDibuat: Promise<SupabaseClient> | null = null;

export async function ambilKlien(): Promise<SupabaseClient> {
  if (klien) return klien;
  if (sedangDibuat) return sedangDibuat;

  sedangDibuat = (async () => {
    const res = await fetch("/api/konfigurasi", { cache: "no-store" });
    const data = await res.json();

    if (!res.ok || !data.siap) {
      sedangDibuat = null;
      throw new Error(data.alasan ?? "Tidak bisa menjangkau pengaturan server.");
    }

    klien = createClient(data.url, data.key, {
      auth: { persistSession: false },
      realtime: { params: { eventsPerSecond: 10 } },
    });
    return klien;
  })();

  return sedangDibuat;
}

/** Ruang percakapan berdua: sama dari kedua sisi, siapa pun yang memulai. */
export function ruangBerdua(kodeA: string, kodeB: string): string {
  return [kodeA, kodeB].sort().join("~");
}
