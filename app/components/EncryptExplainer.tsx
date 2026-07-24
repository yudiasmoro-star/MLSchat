"use client";

// Animasi PENJELAS (bukan hiasan): memperlihatkan RANCANGAN kerja MLSchat.
// Pesan dikunci di HP kamu -> lewat server sebagai sandi acak -> utuh lagi di HP teman.
//
// JUJUR: ini gambaran rancangan, bukan enkripsi yang sedang berjalan.
// Kalimat penutup di bawah menyebutkan itu apa adanya.
//
// Sederhana dengan sengaja: satu pesan tetap, satu gerakan (sandi bergeser).
// Kalau ingin, pengguna boleh mengganti teksnya — tersembunyi di satu tombol kecil.

import { useEffect, useState } from "react";

const PESAN_AWAL = "Ketemuan kopi jam 4 sore?";

const GLYPHS = "◍⋔✦∿⌁▚§∆◇⟡⌘✕⋈▨⬡0189AF";

function buatSandiAcak(panjang: number): string {
  let res = "";
  for (let i = 0; i < Math.max(panjang, 14); i++) {
    res += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }
  return res;
}

export default function EncryptExplainer() {
  const [pesan, setPesan] = useState(PESAN_AWAL);
  const [sandi, setSandi] = useState(() => buatSandiAcak(PESAN_AWAL.length));
  const [bolehUbah, setBolehUbah] = useState(false);

  useEffect(() => {
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (kurangiGerak) return;

    const timer = setInterval(() => {
      setSandi(buatSandiAcak(pesan.length));
    }, 1500);

    return () => clearInterval(timer);
  }, [pesan]);

  return (
    <figure className="explainer" aria-label="Gambaran cara kerja MLSchat">
      <div className="explainer-top">
        <figcaption className="explainer-title">
          Begini rancangan kerjanya
        </figcaption>
        <button
          type="button"
          className="explainer-edit"
          onClick={() => setBolehUbah((v) => !v)}
        >
          {bolehUbah ? "selesai" : "coba pakai kalimatmu sendiri"}
        </button>
      </div>

      {bolehUbah && (
        <input
          type="text"
          className="explainer-input"
          value={pesan}
          maxLength={45}
          autoFocus
          aria-label="Kalimat percobaan"
          onChange={(e) => {
            setPesan(e.target.value);
            setSandi(buatSandiAcak(e.target.value.length));
          }}
        />
      )}

      <div className="ex-track">
        <div className="ex-node">
          <div className="ex-bubble">{pesan || "…"}</div>
          <span className="ex-label">
            HP kamu
            <em>pesan asli</em>
          </span>
        </div>

        <div className="ex-wire" aria-hidden="true">
          <span className="ex-arrow">→</span>
        </div>

        <div className="ex-node">
          <div className="ex-bubble locked">
            <span className="ex-cipher">{sandi}</span>
          </div>
          <span className="ex-label">
            Server kami
            <em>hanya sandi acak</em>
          </span>
        </div>

        <div className="ex-wire" aria-hidden="true">
          <span className="ex-arrow">→</span>
        </div>

        <div className="ex-node">
          <div className="ex-bubble">{pesan || "…"}</div>
          <span className="ex-label">
            HP temanmu
            <em>terbaca lagi</em>
          </span>
        </div>
      </div>

      <p className="ex-caption">
        Begitulah cara kerjanya: isi pesanmu dikunci di HP-mu sendiri, melintas
        di server sebagai sandi acak, dan hanya terbuka kembali di HP lawan
        bicaramu. Untuk <strong>obrolan berdua ini sudah berjalan</strong> — dan
        di dalam ruang obrolan ada tombol untuk memeriksa sendiri apa yang
        tersimpan di server. Untuk <strong>grup, belum</strong>.
      </p>
    </figure>
  );
}
