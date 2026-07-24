"use client";

// Halaman utama MLSchat — alur "daftar tanpa nomor HP" (Tahap 1, bagian tampilan).
// Arah rasa: tenang-berkelas. Kripto pengunci frasa & pengiriman peti ke server
// DITUNDA sampai riset selesai (lihat CLAUDE.md & DESIGN-BRIEF.md).

import { useEffect, useState } from "react";
import EncryptExplainer from "./components/EncryptExplainer";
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

  // ——— Layar sambutan (first impression) ———
  if (layar === "welcome") {
    return (
      <div className="wrap welcome">
        <header className="wordmark">
          MLS<span>chat</span>
        </header>

        <section className="hero">
          <p className="eyebrow">Pesan pribadi, sungguh-sungguh pribadi</p>
          <h1 className="headline">
            Obrolan yang <em>benar-benar</em> milikmu.
          </h1>
          <p className="subhead">
            Ruang percakapan untuk teman dekat dan komunitas kecil. Kamu masuk
            cukup dengan nama panggilan — tanpa nomor HP, tanpa email. Isinya
            dirancang agar tak terbaca siapa pun selain kalian yang mengobrol.
          </p>
        </section>

        <EncryptExplainer />

        <ul className="diffs">
          <li>
            <span className="d-title">Tanpa nomor HP</span>
            <span className="d-desc">
              Daftar dengan nama panggilan saja. Tidak ada nomor untuk diberikan.
            </span>
          </li>
          <li>
            <span className="d-title">Kunci di tanganmu</span>
            <span className="d-desc">
              Identitasmu sebuah frasa rahasia yang hanya kamu yang tahu.
            </span>
          </li>
          <li>
            <span className="d-title">Grup pun tertutup</span>
            <span className="d-desc">
              Bukan cuma chat berdua — obrolan grup juga dirancang terenkripsi.
            </span>
          </li>
        </ul>

        <div className="cta">
          <button className="btn primary" onClick={mulaiDaftar}>
            Buat identitas baru
          </button>
          <button className="btn ghost" disabled title="Menyusul">
            Saya sudah punya identitas
          </button>
          <p className="cta-note">
            Gratis. Selesai dalam satu menit. Tak perlu nomor HP atau email.
          </p>
        </div>

        <footer className="page-foot">
          MLSchat — masih dalam pengembangan. Enkripsi inti sedang dibangun.
        </footer>
      </div>
    );
  }

  // ——— Layar bertahap (form) memakai kartu terpusat ———
  return (
    <div className="wrap">
      <main className="card">
        <header className="wordmark small">
          MLS<span>chat</span>
        </header>

        {layar === "loading" && <p className="muted">Memuat…</p>}

        {layar === "naming" && (
          <>
            <h2 className="card-title">Mau dipanggil apa?</h2>
            <p className="muted">Cukup nama panggilan. Itu saja.</p>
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
            <h2 className="card-title">Simpan frasa pemulihanmu</h2>
            <p className="muted">
              {JUMLAH_KATA_FRASA} kata ini satu-satunya jalan kembali bila kamu
              berganti perangkat. Tuliskan dan simpan di tempat aman.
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
              Jangan pernah membagikan frasa ini. Siapa pun yang tahu bisa
              membuka akunmu.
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
            <h2 className="card-title">
              Halo, <em>{identitas.nickname}</em>
            </h2>
            <p className="muted">
              Identitasmu sudah dibuat dan tersimpan di perangkat ini.
            </p>
            <div className="status">
              <div className="row">
                <span className="dot ok" />
                <div>
                  <div className="label">Terdaftar tanpa nomor HP</div>
                  <div className="sub">
                    Tutup lalu buka lagi — kamu tetap dikenali.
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
            <p className="hint">
              Berikutnya: mengunci identitas dengan frasa, lalu mulai chat.
            </p>
            <div className="actions">
              <button className="btn ghost small" onClick={keluar}>
                Keluar &amp; hapus dari perangkat ini
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
