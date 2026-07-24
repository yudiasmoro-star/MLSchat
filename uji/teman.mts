// Uji ujung-ke-ujung: berperan sebagai TEMAN di perangkat lain.
//
// Skrip ini adalah pihak kedua yang sungguhan — proses terpisah, identitas
// terpisah, kunci terpisah. Ia bicara ke Supabase yang sama seperti browser.
//
// Jalankan dari folder proyek:
//   node --experimental-strip-types uji/teman.mts <KODE_TEMAN> [pesan]
//
// Yang dibuktikan:
//   1. Pesan dari pihak lain bisa dibuka di sini (dan sebaliknya).
//   2. Yang tersimpan di server hanyalah sandi acak.

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { bukaPesan, kunciPesan, kunciPublikDariSeed } from "../app/lib/kripto.ts";

// --- baca pengaturan dari .env ---
const env: Record<string, string> = {};
for (const baris of readFileSync(".env", "utf8").split("\n")) {
  const m = baris.match(/^([A-Z_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
}
const klien = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false },
});

// --- identitas "teman" (tetap, supaya bisa dipakai berulang) ---
const SEED_TEMAN =
  "11223344556677889900aabbccddeeff11223344556677889900aabbccddeeff";
const KODE_TEMAN = "TEMANUJI";
const NAMA_TEMAN = "Teman Uji";

const kodeLawan = (process.argv[2] ?? "").toUpperCase();
const pesanDikirim = process.argv[3] ?? "";

if (!kodeLawan) {
  console.error("Pakai: node --experimental-strip-types uji/teman.mts <KODE> [pesan]");
  process.exit(1);
}

const pubTeman = kunciPublikDariSeed(SEED_TEMAN);
const ruang = [KODE_TEMAN, kodeLawan].sort().join("~");

// 1. Umumkan kunci publik teman
await klien
  .from("profil")
  .upsert(
    { kode_publik: KODE_TEMAN, nickname: NAMA_TEMAN, kunci_publik: pubTeman },
    { onConflict: "kode_publik" }
  );
console.log(`Teman siap · kode ${KODE_TEMAN} · ruang ${ruang}`);

// 2. Kalau diminta, kirim pesan terkunci
if (pesanDikirim) {
  const { data: profilLawan } = await klien
    .from("profil")
    .select("kunci_publik")
    .eq("kode_publik", kodeLawan)
    .maybeSingle();

  if (!profilLawan?.kunci_publik) {
    console.error(
      `Kunci publik ${kodeLawan} belum ada di server — buka ruang ini dulu di browser.`
    );
    process.exit(1);
  }

  const terkunci = await kunciPesan(pesanDikirim, [
    profilLawan.kunci_publik,
    pubTeman,
  ]);
  const { error } = await klien
    .from("pesan")
    .insert({ ruang, pengirim: KODE_TEMAN, isi: terkunci });
  if (error) throw error;
  console.log(`Terkirim: "${pesanDikirim}"`);
}

// 3. Baca seluruh isi ruang — mentah dari server, lalu dibuka
const { data } = await klien
  .from("pesan")
  .select("*")
  .eq("ruang", ruang)
  .order("dikirim_pada", { ascending: true });

console.log(`\n=== ${data?.length ?? 0} pesan di ruang ini ===`);
for (const p of data ?? []) {
  let terbaca: string;
  try {
    terbaca = await bukaPesan(p.isi, SEED_TEMAN);
  } catch (e) {
    terbaca = "<tidak bisa dibuka: " + (e as Error).message + ">";
  }
  console.log(`\n[${p.pengirim}]`);
  console.log(`  yang dilihat server : ${p.isi.slice(0, 88)}…`);
  console.log(`  setelah dibuka      : ${terbaca}`);
}
