"use client";

// Halaman utama MLSchat — alur "daftar tanpa nomor HP" (Tahap 1, bagian tampilan).
// Kripto pengunci frasa & pengiriman peti ke server DITUNDA sampai riset selesai.

import { useEffect, useMemo, useState } from "react";
import {
  ambilIdentitas,
  buatFrasa,
  buatSeedIdentitas,
  hapusIdentitas,
  simpanIdentitas,
  type Identitas,
  JUMLAH_KATA_FRASA,
} from "./lib/identity";

type Layar = "loading" | "welcome" | "naming" | "showphrase" | "home";

export default function Home() {
  const [layar, setLayar] = useState<Layar>("loading");
  const [identitas, setIdentitas] = useState<Identitas | null>(null);
  const [nickname, setNickname] = useState("");
  const [tersimpan, setTersimpan] = useState(false);

  // Frasa dibuat sekali saja saat masuk layar showphrase.
  const [frasa, setFrasa] = useState("");

  useEffect(() => {
    const ada = ambilIdentitas();
    if (ada) {
      setIdentitas(ada);
      setLayar("home");
    } else {
      setLayar("welcome");
    }
  }, []);

  function mulaiDaftar() {
    setNickname("");
    setLayar("naming");
  }

  function lanjutKeFrasa() {
    if (nickname.trim().length < 1) return;
    setFrasa(buatFrasa());
    setTersimpan(false);
    setLayar("showphrase");
  }

  function selesaikanDaftar() {
    const id: Identitas = {
      nickname: nickname.trim(),
      seedHex: buatSeedIdentitas(),
      dibuatPada: new Date().toISOString(),
    };
    simpanIdentitas(id);
    setIdentitas(id);
    setLayar("home");
  }

  function keluar() {
    hapusIdentitas();
    setIdentitas(null);
    setNickname("");
    setFrasa("");
    setLayar("welcome");
  }

  return (
    <main className="card">
      <div className="logo">
        MLS<span>chat</span>
      </div>

      {layar === "loading" && <p className="tagline">Memuat…</p>}

      {layar === "welcome" && (
        <>
          <p className="tagline">
            Obrolan terenkripsi tanpa nomor HP. Identitasmu milikmu sendiri.
          </p>
          <div className="actions">
            <button className="btn primary" onClick={mulaiDaftar}>
              Buat identitas baru
            </button>
            <button className="btn ghost" disabled title="Menyusul">
              Saya sudah punya identitas
            </button>
          </div>
          <p className="foot">
            Pemulihan di perangkat lain menyusul setelah bagian keamanan
            terpasang.
          </p>
        </>
      )}

      {layar === "naming" && (
        <>
          <p className="tagline">Mau dipanggil apa? Cukup nama panggilan.</p>
          <input
            className="input"
            placeholder="Nama panggilan"
            value={nickname}
            maxLength={30}
            autoFocus
            onChange={(e) => setNickname(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && lanjutKeFrasa()}
          />
          <p className="hint">
            Tidak ada kolom nomor HP maupun email. Itu memang disengaja.
          </p>
          <div className="actions">
            <button
              className="btn primary"
              onClick={lanjutKeFrasa}
              disabled={nickname.trim().length < 1}
            >
              Lanjut
            </button>
            <button className="btn ghost" onClick={() => setLayar("welcome")}>
              Kembali
            </button>
          </div>
        </>
      )}

      {layar === "showphrase" && (
        <>
          <p className="tagline">
            Ini <b>frasa pemulihan</b>-mu ({JUMLAH_KATA_FRASA} kata). Simpan
            baik-baik — ini satu-satunya jalan kembali kalau ganti perangkat.
          </p>
          <div className="phrase">
            {frasa.split("-").map((k, i) => (
              <span className="word" key={i}>
                <span className="num">{i + 1}</span>
                {k}
              </span>
            ))}
          </div>
          <p className="hint warn">
            Jangan pernah membagikan frasa ini. Siapa pun yang tahu bisa membuka
            akunmu.
          </p>
          <label className="check">
            <input
              type="checkbox"
              checked={tersimpan}
              onChange={(e) => setTersimpan(e.target.checked)}
            />
            Saya sudah menyimpan frasa ini di tempat aman
          </label>
          <div className="actions">
            <button
              className="btn primary"
              onClick={selesaikanDaftar}
              disabled={!tersimpan}
            >
              Selesai — masuk
            </button>
          </div>
        </>
      )}

      {layar === "home" && identitas && (
        <>
          <p className="tagline">
            Halo, <b>{identitas.nickname}</b> 👋 Identitasmu sudah dibuat dan
            tersimpan di perangkat ini.
          </p>
          <div className="status">
            <div className="row">
              <span className="dot ok" />
              <div>
                <div className="label">Terdaftar tanpa nomor HP</div>
                <div className="sub">
                  Tutup lalu buka lagi halaman ini — kamu tetap dikenali.
                </div>
              </div>
            </div>
            <div className="row">
              <span className="dot pending" />
              <div>
                <div className="label">Daftar obrolan</div>
                <div className="sub">Masih kosong. Undang teman menyusul.</div>
              </div>
            </div>
          </div>
          <p className="foot">
            Tahap 1 — daftar tanpa nomor HP.<br />
            Berikutnya: mengunci identitas dengan frasa, lalu chat.
          </p>
          <div className="actions">
            <button className="btn ghost small" onClick={keluar}>
              Keluar &amp; hapus dari perangkat ini
            </button>
          </div>
        </>
      )}
    </main>
  );
}
