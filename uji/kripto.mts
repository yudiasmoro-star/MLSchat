// Uji lapisan penguncian MLSchat.
// Jalankan dari folder proyek:  node --experimental-strip-types uji/kripto.mts
import { kunciPesan, bukaPesan, kunciPublikDariSeed } from "../app/lib/kripto.ts";

function seedAcak(): string {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
}

const seedA = seedAcak(); // "Beye"
const seedB = seedAcak(); // temannya
const seedC = seedAcak(); // orang luar yang mengintip
const pubA = kunciPublikDariSeed(seedA);
const pubB = kunciPublikDariSeed(seedB);

const asli = "Ketemuan kopi jam 4 sore? 🤝 rahasia ya";
const terkunci = await kunciPesan(asli, [pubB, pubA]);

console.log("1. yang tersimpan di server (potongan):");
console.log("   " + terkunci.slice(0, 110) + "...");
console.log("   memuat teks asli?", terkunci.includes("kopi") ? "YA (BAHAYA!)" : "tidak");

console.log("2. dibuka temannya   :", await bukaPesan(terkunci, seedB));
console.log("3. dibuka pengirim   :", await bukaPesan(terkunci, seedA));

try {
  await bukaPesan(terkunci, seedC);
  console.log("4. orang luar        : BISA MEMBUKA — GAGAL TOTAL");
} catch (e) {
  console.log("4. orang luar        : ditolak ✓ (" + (e as Error).message + ")");
}

// Pesan yang diutak-atik harus ditolak, bukan menghasilkan teks ngawur.
const rusak = JSON.parse(terkunci);
const c = rusak.amplop[0].c;
rusak.amplop[0].c = c.slice(0, -4) + (c.slice(-4) === "AAAA" ? "BBBB" : "AAAA");
try {
  await bukaPesan(JSON.stringify(rusak), seedB);
  console.log("5. pesan diubah orang: LOLOS — GAGAL TOTAL");
} catch {
  console.log("5. pesan diubah orang: ditolak ✓");
}

const dua = await kunciPesan(asli, [pubB, pubA]);
console.log("6. dua kuncian pesan sama menghasilkan sandi berbeda?",
  dua !== terkunci ? "ya ✓" : "TIDAK — BAHAYA");
