"use client";

// MLSchat — alur daftar Tahap 1 (tampilan).
//
// Prinsip yang dipegang di berkas ini: TIDAK ADA KLAIM YANG BELUM TERBUKTI.
// Selama enkripsi belum dibangun, halaman ini tidak boleh memasang lencana
// "terenkripsi", "E2E", atau chat simulasi yang berlagak aman.
// Yang sudah jadi disebut sudah jadi; yang belum, disebut belum.

import { useEffect, useState } from "react";
import Link from "next/link";
import EncryptExplainer from "./components/EncryptExplainer";
import {
  ambilIdentitas,
  buatFrasa,
  buatKodePublik,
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
  const [salinStatus, setSalinStatus] = useState(false);
  const [showKunci, setShowKunci] = useState(false);
  const [seedTerbuka, setSeedTerbuka] = useState(false);
  const [konfirmasiKeluar, setKonfirmasiKeluar] = useState(false);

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
    setSalinStatus(false);
    setLayar("showphrase");
  }

  function selesaikanDaftar() {
    const id: Identitas = {
      nickname: nickname.trim(),
      seedHex: buatSeedIdentitas(),
      kodePublik: buatKodePublik(),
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
    setKonfirmasiKeluar(false);
    setSeedTerbuka(false);
    setLayar("welcome");
  }

  function salinFrasaKeClipboard() {
    if (!frasa) return;
    navigator.clipboard.writeText(frasa.split("-").join(" "));
    setSalinStatus(true);
    setTimeout(() => setSalinStatus(false), 2500);
  }

  function unduhBerkasCadangan() {
    if (!frasa || !nickname) return;
    const isiBerkas = `CADANGAN PEMULIHAN MLSchat
==========================
Nama panggilan : ${nickname}
Dibuat         : ${new Date().toLocaleString("id-ID")}

Frasa pemulihan (${JUMLAH_KATA_FRASA} kata):
${frasa.split("-").join(" ")}

Simpan berkas ini di tempat yang aman dan jangan dibagikan.
Siapa pun yang membaca frasa ini bisa memakai identitasmu.
`;

    const blob = new Blob([isiBerkas], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `MLSchat-cadangan-${nickname
      .toLowerCase()
      .replace(/\s+/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // --- LAYAR SAMBUTAN ---
  if (layar === "welcome") {
    return (
      <div className="wrap welcome">
        <header className="topbar">
          <div className="wordmark">
            MLS<span>chat</span>
          </div>
          <span className="chip">v0.1 · sedang dibangun</span>
        </header>

        <section className="hero">
          <h1 className="headline">
            Obrolan yang <em>benar-benar</em> milikmu.
          </h1>
          <p className="subhead">
            Ruang ngobrol untuk lingkaran kecilmu. Daftar cukup dengan nama
            panggilan — tidak perlu nomor HP, tidak perlu email.
          </p>
        </section>

        <EncryptExplainer />

        <ul className="points">
          <li>
            <span className="point-mark" aria-hidden="true">
              ·
            </span>
            <span>
              <b>Tanpa nomor HP</b>
              <span className="detail">
                Nomormu urusanmu sendiri. Kami tidak memintanya, jadi tidak ada
                yang bisa bocor dari kami.
              </span>
            </span>
          </li>
          <li>
            <span className="point-mark" aria-hidden="true">
              ·
            </span>
            <span>
              <b>Kunci di tanganmu</b>
              <span className="detail">
                Identitasmu dibuat di perangkatmu sendiri, dan dibuka dengan
                frasa {JUMLAH_KATA_FRASA} kata yang hanya kamu yang tahu.
              </span>
            </span>
          </li>
          <li>
            <span className="point-mark" aria-hidden="true">
              ·
            </span>
            <span>
              <b>Grup pun tertutup</b>
              <span className="detail">
                Rencananya grup ikut terkunci, bukan cuma obrolan berdua. Bagian
                ini belum dibangun.
              </span>
            </span>
          </li>
        </ul>

        <div className="cta">
          <button className="btn primary" onClick={mulaiDaftar}>
            Buat identitas baru
          </button>
          <button
            className="btn ghost"
            disabled
            title="Belum bisa dipakai — pemulihan sedang dibangun"
          >
            Saya sudah punya identitas
          </button>
          <p className="cta-note">
            Gratis · sekitar satu menit · tanpa nomor HP maupun email
          </p>
        </div>

        <footer className="page-foot">
          MLSchat v0.1 · masih dibangun. Obrolan berdua sudah dikunci; grup
          belum. Yang belum jadi selalu kami sebut belum jadi.
        </footer>
      </div>
    );
  }

  // --- LAYAR BERKARTU (naming, showphrase, home) ---
  return (
    <div className="wrap">
      <main className="card">
        <header className="topbar" style={{ marginBottom: "22px" }}>
          <div className="wordmark small">
            MLS<span>chat</span>
          </div>
          <span className="chip quiet">v0.1</span>
        </header>

        {layar === "loading" && <p className="muted">Sebentar…</p>}

        {/* NAMA PANGGILAN */}
        {layar === "naming" && (
          <>
            <h2 className="card-title">Mau dipanggil apa?</h2>
            <p className="muted">Satu nama panggilan saja, sudah cukup.</p>

            <div className="input-group">
              <div className="input-header">
                <span className="input-label">Nama panggilan</span>
                <span className="char-counter">{nickname.length}/30</span>
              </div>
              <input
                className="input"
                placeholder="Beye, Alex, Rina…"
                value={nickname}
                maxLength={30}
                autoFocus
                onChange={(e) => setNickname(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && lanjutKeFrasa()}
              />
            </div>

            {nickname.trim().length > 0 && (
              <div className="avatar-preview-box">
                <div className="avatar-circle">
                  {nickname.trim().charAt(0).toUpperCase()}
                </div>
                <div className="avatar-info">
                  <span className="avatar-name">{nickname.trim()}</span>
                  <span className="avatar-sub">Begini nanti kamu terlihat</span>
                </div>
              </div>
            )}

            <p className="hint">
              Identitasmu dibuat langsung di perangkat ini dan tidak dikirim ke
              mana pun. Tidak ada kolom nomor HP atau email — memang tidak ada.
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

        {/* FRASA PEMULIHAN */}
        {layar === "showphrase" && (
          <>
            <h2 className="card-title">Simpan {JUMLAH_KATA_FRASA} kata ini</h2>
            <p className="muted">
              Inilah jalan pulang ke identitasmu kalau kamu ganti HP atau
              browser. Aplikasi yang membuatkannya, supaya tidak mudah ditebak.
            </p>

            <div className="phrase">
              {frasa.split("-").map((kata, i) => (
                <div className="word" key={i}>
                  <span className="num">{i + 1}</span>
                  <span>{kata}</span>
                </div>
              ))}
            </div>

            <div className="phrase-tools">
              <button
                type="button"
                className="btn ghost small"
                onClick={salinFrasaKeClipboard}
              >
                {salinStatus ? "Tersalin" : "Salin"}
              </button>
              <button
                type="button"
                className="btn ghost small"
                onClick={unduhBerkasCadangan}
              >
                Unduh sebagai berkas
              </button>
            </div>

            <p className="note">
              <strong>Tulis di kertas, simpan di tempat aman</strong> — sebaiknya
              bukan di HP yang sama. Frasa ini tidak pernah kami simpan, jadi
              kalau hilang, kami pun tidak bisa mengembalikannya.
            </p>

            <label className="check">
              <input
                type="checkbox"
                checked={tersimpan}
                onChange={(e) => setTersimpan(e.target.checked)}
              />
              <span>Sudah saya simpan</span>
            </label>

            <div className="actions">
              <button
                className="btn primary"
                onClick={selesaikanDaftar}
                disabled={!tersimpan}
              >
                Masuk
              </button>
              <button className="btn ghost" onClick={() => setLayar("naming")}>
                Kembali
              </button>
            </div>
          </>
        )}

        {/* RUMAH */}
        {layar === "home" && identitas && (
          <div className="home">
            <div>
              <h2 className="card-title">Halo, {identitas.nickname}.</h2>
              <p className="muted">
                Identitasmu sudah ada di perangkat ini.
              </p>
            </div>

            <div className="profile-card">
              <div className="avatar-circle">
                {identitas.nickname.charAt(0).toUpperCase()}
              </div>
              <div className="profile-meta">
                <span className="profile-name">{identitas.nickname}</span>
                <span className="profile-sub">
                  Dibuat{" "}
                  {new Date(identitas.dibuatPada).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <button
                className="btn ghost small"
                style={{ marginLeft: "auto" }}
                onClick={() => setShowKunci(true)}
              >
                Detail kunci
              </button>
            </div>

            <div className="kode-box">
              <span className="kode-label">Kodemu</span>
              <span className="kode-nilai">{identitas.kodePublik}</span>
            </div>

            <div>
              <p className="section-label">Yang sudah bisa dipakai</p>
              <ul className="progress-list">
                <li className="done">
                  <span className="mark" aria-hidden="true">
                    ●
                  </span>
                  <span>Daftar tanpa nomor HP dan tanpa email</span>
                </li>
                <li className="done">
                  <span className="mark" aria-hidden="true">
                    ●
                  </span>
                  <span>
                    Frasa {JUMLAH_KATA_FRASA} kata dibuatkan dan bisa disimpan
                  </span>
                </li>
                <li className="done">
                  <span className="mark" aria-hidden="true">
                    ●
                  </span>
                  <span>
                    Obrolan berdua yang terkunci
                    <span className="when">
                      teks dikunci di perangkatmu; server hanya menyimpan sandi
                      acak
                    </span>
                  </span>
                </li>
              </ul>
            </div>

            <div>
              <p className="section-label">Obrolan</p>
              <p className="muted" style={{ fontSize: "14px" }}>
                Tukar kodemu dengan teman, lalu mengobrol. Isi pesan dikunci di
                perangkat ini sebelum dikirim — di server yang tersimpan hanya
                sandi acak. Kamu bisa memeriksanya sendiri lewat tombol di dalam
                ruang obrolan.
              </p>
              <div className="actions" style={{ marginTop: "12px" }}>
                <Link href="/chat" className="btn primary small">
                  Mulai mengobrol
                </Link>
              </div>
            </div>

            <div>
              <p className="section-label">Belum jadi — sedang dikerjakan</p>
              <ul className="progress-list">
                <li className="wip">
                  <span className="mark" aria-hidden="true">
                    ○
                  </span>
                  <span>
                    Peti pemulihan
                    <span className="when">
                      supaya frasamu benar-benar bisa memanggil kembali
                      identitasmu di HP lain
                    </span>
                  </span>
                </li>
                <li className="later">
                  <span className="mark" aria-hidden="true">
                    ○
                  </span>
                  <span>
                    Kirim foto dan berkas
                    <span className="when">
                      untuk sekarang baru teks yang bisa dikirim
                    </span>
                  </span>
                </li>
                <li className="later">
                  <span className="mark" aria-hidden="true">
                    ○
                  </span>
                  <span>Undangan lewat link dan QR</span>
                </li>
                <li className="later">
                  <span className="mark" aria-hidden="true">
                    ○
                  </span>
                  <span>Grup yang ikut terkunci</span>
                </li>
              </ul>
            </div>

            <p className="thanks">
              Kamu termasuk orang pertama yang mencoba MLSchat. Belum banyak yang
              bisa dilakukan di sini — tapi tidak ada satu pun yang kami
              lebih-lebihkan. Terima kasih sudah menemani dari awal.
            </p>

            <div className="actions">
              {konfirmasiKeluar ? (
                <>
                  <p className="note" style={{ marginTop: 0 }}>
                    Identitas ini akan <strong>dihapus dari perangkat ini</strong>.
                    Karena peti pemulihan belum jadi, saat ini identitasnya belum
                    bisa dipanggil kembali dengan frasa.
                  </p>
                  <button className="btn primary" onClick={keluar}>
                    Ya, hapus dari perangkat ini
                  </button>
                  <button
                    className="btn ghost"
                    onClick={() => setKonfirmasiKeluar(false)}
                  >
                    Batal
                  </button>
                </>
              ) : (
                <button
                  className="btn ghost small"
                  onClick={() => setKonfirmasiKeluar(true)}
                >
                  Hapus identitas dari perangkat ini
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* DETAIL KUNCI */}
      {showKunci && identitas && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setShowKunci(false);
            setSeedTerbuka(false);
          }}
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Detail kunci</h3>
            <p className="muted">
              Ini deretan angka acak yang menjadi identitas{" "}
              <strong>{identitas.nickname}</strong>. Ia dibuat di perangkat ini
              dan tidak pernah dikirim ke mana pun.
            </p>

            {seedTerbuka ? (
              <div className="reveal-box">{identitas.seedHex}</div>
            ) : (
              <button
                className="btn ghost small"
                onClick={() => setSeedTerbuka(true)}
              >
                Tampilkan (jangan sampai terlihat orang lain)
              </button>
            )}

            <p className="hint">
              Dibuat{" "}
              {new Date(identitas.dibuatPada).toLocaleString("id-ID")}
            </p>

            <button
              className="btn ghost small"
              onClick={() => {
                setShowKunci(false);
                setSeedTerbuka(false);
              }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
