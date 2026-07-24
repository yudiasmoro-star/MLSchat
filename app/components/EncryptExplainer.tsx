"use client";

// Animasi PENJELAS (bukan hiasan): memperlihatkan prinsip kerja MLSchat.
// Pesan yang sama tampil utuh di HP kamu & HP teman, tapi di server hanya
// terlihat sebagai sandi acak. Satu-satunya gerak: sandi di server yang
// bergeser pelan — tenang, tidak norak. Menghormati "kurangi gerak".

import { useEffect, useState } from "react";

const PESAN = "Hai, apa kabar?";
const GLYPH = "◍⋔✦∿⌁▚§∆◇⟡⌘✕⋈▨⬡#";

function acak(panjang: number): string {
  let s = "";
  for (let i = 0; i < panjang; i++) {
    s += GLYPH[Math.floor(Math.random() * GLYPH.length)];
  }
  return s;
}

export default function EncryptExplainer() {
  const [sandi, setSandi] = useState(() => acak(PESAN.length));

  useEffect(() => {
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (kurangiGerak) return;

    const t = setInterval(() => setSandi(acak(PESAN.length)), 1500);
    return () => clearInterval(t);
  }, []);

  return (
    <figure className="explainer" aria-label="Cara kerja enkripsi MLSchat">
      <div className="ex-track">
        <div className="ex-node">
          <div className="ex-bubble open">{PESAN}</div>
          <span className="ex-label">HP kamu</span>
        </div>

        <div className="ex-wire" aria-hidden="true">
          <span className="ex-arrow">→</span>
        </div>

        <div className="ex-node">
          <div className="ex-bubble locked">
            <span className="ex-cipher">{sandi}</span>
          </div>
          <span className="ex-label dim">
            Server &amp; admin
            <br />
            <em>hanya sandi acak</em>
          </span>
        </div>

        <div className="ex-wire" aria-hidden="true">
          <span className="ex-arrow">→</span>
        </div>

        <div className="ex-node">
          <div className="ex-bubble open">{PESAN}</div>
          <span className="ex-label">HP teman</span>
        </div>
      </div>

      <figcaption className="ex-caption">
        Isi pesan dikunci di HP-mu, melintas sebagai sandi acak, dan hanya
        terbuka lagi di HP lawan bicaramu. Begitulah rancangannya.
      </figcaption>
    </figure>
  );
}
