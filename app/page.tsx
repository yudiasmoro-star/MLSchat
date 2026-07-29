"use client";

// MLSchat — alur daftar Tahap 1 (tampilan).
//
// Prinsip yang dipegang di berkas ini: TIDAK ADA KLAIM YANG BELUM TERBUKTI.
// Selama enkripsi belum dibangun, halaman ini tidak boleh memasang lencana
// "terenkripsi", "E2E", atau chat simulasi yang berlagak aman.
// Yang sudah jadi disebut sudah jadi; yang belum, disebut belum.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import EncryptExplainer from "./components/EncryptExplainer";
import {
  ambilIdentitas,
  buatKodePublik,
  buatSeedIdentitas,
  hapusIdentitas,
  simpanIdentitas,
  tandaiPetiTersimpan,
  type Identitas,
} from "./lib/identity";
import {
  ambilPetiDariServer,
  cabutPetiLama,
  simpanPetiKeServer,
} from "./lib/peti";
import {
  ambilKunciSidikJari,
  buatKunciSidikJari,
  dukunganSidikJari,
  GalatSidikJari,
} from "./lib/passkey";
import { bacaBerkasKunci, unduhBerkasKunci } from "./lib/berkasKunci";

/** Ubah pesan galat teknis jadi kalimat yang bisa dipahami tanpa jargon. */
function jelaskanGalatPeti(e: unknown): string {
  let pesan: string;
  if (e instanceof Error) {
    pesan = e.message;
  } else if (e && typeof e === "object") {
    const o = e as { message?: unknown; code?: unknown; details?: unknown };
    pesan =
      [o.message, o.details, o.code]
        .filter((x) => typeof x === "string")
        .join(" · ") || "Terjadi gangguan yang tidak dikenali.";
  } else {
    pesan = String(e);
  }

  if (/schema cache|does not exist|PGRST205/i.test(pesan)) {
    return (
      "Peti pemulihan belum disiapkan di server — tabelnya belum dibuat. " +
      "Ini urusan teknis, bukan salahmu."
    );
  }
  if (/Failed to fetch|NetworkError/i.test(pesan)) {
    return "Tidak bisa menjangkau server. Cek sambungan internetmu.";
  }
  return pesan;
}

type Layar =
  | "loading"
  | "welcome"
  | "naming"
  | "amankan" // pasang jalan pulang (sidik jari / berkas)
  | "pulihkan" // panggil kembali identitas di perangkat baru
  | "home";

export default function Home() {
  const [layar, setLayar] = useState<Layar>("loading");
  const [identitas, setIdentitas] = useState<Identitas | null>(null);
  const [nickname, setNickname] = useState("");
  const [showKunci, setShowKunci] = useState(false);
  const [seedTerbuka, setSeedTerbuka] = useState(false);
  const [konfirmasiKeluar, setKonfirmasiKeluar] = useState(false);

  // null = belum selesai diperiksa. Dibedakan dari false supaya tampilan
  // tidak sempat berkedip menawarkan berkas kunci padahal sidik jari ada.
  const [adaSidikJari, setAdaSidikJari] = useState<boolean | null>(null);

  const [sedangKerja, setSedangKerja] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [berkasBaruSiap, setBerkasBaruSiap] = useState(false);
  const inputBerkas = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const ada = ambilIdentitas();
    if (ada) {
      setIdentitas(ada);
      setLayar("home");
    } else {
      setLayar("welcome");
    }
    void dukunganSidikJari().then(setAdaSidikJari);
  }, []);

  function mulaiDaftar() {
    setNickname("");
    setGalat(null);
    setLayar("naming");
  }

  /**
   * Buat identitas lalu langsung tawarkan cara mengamankannya.
   *
   * Identitas dibuat DULU, jalan pulangnya belakangan. Kalau pengguna
   * membatalkan sidik jari, ia tetap bisa memakai aplikasinya — cuma belum
   * punya cadangan, dan halaman rumah akan mengatakannya terus terang.
   */
  function lanjutKeAmankan() {
    if (nickname.trim().length < 1) return;
    const id: Identitas = {
      nickname: nickname.trim(),
      seedHex: buatSeedIdentitas(),
      kodePublik: buatKodePublik(),
      dibuatPada: new Date().toISOString(),
    };
    simpanIdentitas(id);
    setIdentitas(id);
    setGalat(null);
    setBerkasBaruSiap(false);
    setLayar("amankan");
  }

  /** Untuk identitas yang sudah ada tapi belum punya jalan pulang. */
  function mulaiAmankan() {
    if (!identitas) return;
    setGalat(null);
    setBerkasBaruSiap(false);
    setLayar("amankan");
  }

  /**
   * Simpan peti ke server, lalu cabut peti lama kalau ada.
   *
   * Urutannya disengaja: peti BARU disimpan lebih dulu, peti lama dicabut
   * belakangan. Kalau dibalik, kegagalan di tengah jalan bisa meninggalkan
   * pengguna tanpa peti sama sekali — kehilangan jalan pulang jauh lebih
   * berbahaya daripada meninggalkan satu baris sandi usang di server.
   */
  async function simpanCadangan(rahasia: Uint8Array, id: Identitas) {
    const petiLama = id.petiId;
    const petiIdBaru = await simpanPetiKeServer(rahasia, id);
    setIdentitas(tandaiPetiTersimpan(id, petiIdBaru, "sidikJari"));
    if (petiLama && petiLama !== petiIdBaru) void cabutPetiLama(petiLama);
  }

  async function amankanDenganSidikJari() {
    if (!identitas || sedangKerja) return;
    setSedangKerja(true);
    setGalat(null);
    try {
      const { rahasia } = await buatKunciSidikJari(
        identitas.nickname,
        identitas.kodePublik
      );
      await simpanCadangan(rahasia, identitas);
      setLayar("home");
    } catch (e) {
      setGalat(
        e instanceof GalatSidikJari ? e.message : jelaskanGalatPeti(e)
      );
    } finally {
      setSedangKerja(false);
    }
  }

  /**
   * Jalan pengaman untuk perangkat tanpa sidik jari. Tidak ada peti di
   * server sama sekali di jalur ini — kuncinya ada di berkas milik pengguna.
   */
  function amankanDenganBerkas() {
    if (!identitas) return;
    unduhBerkasKunci(identitas);
    setIdentitas(
      tandaiPetiTersimpan(identitas, identitas.petiId, "berkas")
    );
    setBerkasBaruSiap(true);
  }

  /**
   * Unduh berkas kunci dari halaman rumah, kapan saja.
   *
   * Berbeda dari `amankanDenganBerkas`: yang ini TIDAK menurunkan status
   * "jalan pulang" jadi "berkas" kalau sidik jari sudah aktif — berkasnya
   * cuma cadangan tambahan / alat pindah alamat. Status hanya diisi kalau
   * identitas ini memang belum punya jalan pulang sama sekali.
   */
  function simpanBerkasKunci() {
    if (!identitas) return;
    unduhBerkasKunci(identitas);
    if (!identitas.caraPulih) {
      setIdentitas(tandaiPetiTersimpan(identitas, identitas.petiId, "berkas"));
    }
    setBerkasBaruSiap(true);
  }

  function mulaiPulihkan() {
    setGalat(null);
    setLayar("pulihkan");
  }

  async function pulihkanDenganSidikJari() {
    if (sedangKerja) return;
    setSedangKerja(true);
    setGalat(null);
    try {
      const { rahasia } = await ambilKunciSidikJari();
      const ditemukan = await ambilPetiDariServer(rahasia);
      if (!ditemukan) {
        setGalat(
          "Sidik jarinya terbaca, tapi tidak ada identitas MLSchat yang tersimpan untuknya. " +
            "Mungkin ini perangkat/akun yang berbeda dari waktu kamu mendaftar."
        );
        return;
      }
      setIdentitas(
        tandaiPetiTersimpan(ditemukan.identitas, ditemukan.petiId, "sidikJari")
      );
      setLayar("home");
    } catch (e) {
      setGalat(
        e instanceof GalatSidikJari ? e.message : jelaskanGalatPeti(e)
      );
    } finally {
      setSedangKerja(false);
    }
  }

  async function pulihkanDariBerkas(berkas: File | undefined) {
    if (!berkas || sedangKerja) return;
    setSedangKerja(true);
    setGalat(null);
    try {
      const id = await bacaBerkasKunci(berkas);
      simpanIdentitas({ ...id, caraPulih: "berkas", petiTersimpan: true });
      setIdentitas(ambilIdentitas());
      setLayar("home");
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Berkasnya tidak bisa dibaca.");
    } finally {
      setSedangKerja(false);
      if (inputBerkas.current) inputBerkas.current.value = "";
    }
  }

  function keluar() {
    hapusIdentitas();
    setIdentitas(null);
    setNickname("");
    setKonfirmasiKeluar(false);
    setSeedTerbuka(false);
    setGalat(null);
    setLayar("welcome");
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
                Identitasmu dibuat di perangkatmu sendiri dan dibuka dengan
                sidik jarimu. Tidak ada kata sandi, tidak ada yang perlu
                dihafal.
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
          <button className="btn ghost" onClick={mulaiPulihkan}>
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
                onKeyDown={(e) => e.key === "Enter" && lanjutKeAmankan()}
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
                onClick={lanjutKeAmankan}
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

        {/* PASANG JALAN PULANG */}
        {layar === "amankan" && identitas && (
          <>
            <h2 className="card-title">
              {adaSidikJari === false
                ? "Simpan kunci cadanganmu"
                : "Amankan dengan sidik jari"}
            </h2>

            {adaSidikJari === null && <p className="muted">Sebentar…</p>}

            {adaSidikJari === true && (
              <>
                <p className="muted">
                  Supaya identitasmu bisa dipanggil kembali kalau HP ini hilang,
                  rusak, atau kamu ganti perangkat. Cukup sekali, sekarang.
                </p>

                <p className="note">
                  Tidak ada kata sandi, tidak ada kata yang harus ditulis di
                  kertas. Perangkatmu yang menyimpan kuncinya, dan cuma jarimu
                  yang bisa membukanya.
                </p>

                {galat && <p className="galat">{galat}</p>}

                <div className="actions">
                  <button
                    className="btn primary"
                    onClick={amankanDenganSidikJari}
                    disabled={sedangKerja}
                  >
                    {sedangKerja ? "Menunggu jarimu…" : "Amankan sekarang"}
                  </button>
                  <button
                    className="btn ghost"
                    onClick={() => setLayar("home")}
                    disabled={sedangKerja}
                  >
                    Nanti saja
                  </button>
                </div>

                {/* Kejujuran yang wajib tampil: pengguna berhak tahu jalan
                    pulangnya menumpang pada akun Apple/Google mereka. */}
                <p className="hint">
                  Kuncinya ikut tersimpan di akun Apple/Google-mu, jadi masih
                  ada saat kamu ganti HP. Kalau akun itu ikut hilang dan tidak
                  ada perangkat lain yang masih memegang identitasmu, MLSchat
                  tidak bisa mengembalikannya — kami memang tidak menyimpan
                  kuncimu.
                </p>
              </>
            )}

            {adaSidikJari === false && (
              <>
                <p className="muted">
                  Perangkat ini belum mendukung pengaman sidik jari, jadi kita
                  pakai cara lain: satu berkas kunci yang kamu simpan sendiri.
                </p>

                {berkasBaruSiap ? (
                  <p className="note">
                    <strong>Berkasnya sudah diunduh.</strong> Pindahkan ke
                    tempat yang cuma kamu yang bisa buka — Google Drive,
                    iCloud, atau folder pribadi di HP. Jangan dikirim ke grup.
                  </p>
                ) : (
                  <p className="note">
                    Berkas ini <strong>setara kunci rumah</strong>: siapa pun
                    yang membukanya bisa memakai identitasmu dan membaca
                    obrolanmu. Simpan di tempat pribadi.
                  </p>
                )}

                {galat && <p className="galat">{galat}</p>}

                <div className="actions">
                  <button className="btn primary" onClick={amankanDenganBerkas}>
                    {berkasBaruSiap ? "Unduh sekali lagi" : "Simpan berkas kunci"}
                  </button>
                  <button className="btn ghost" onClick={() => setLayar("home")}>
                    {berkasBaruSiap ? "Selesai" : "Nanti saja"}
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* PANGGIL KEMBALI IDENTITAS */}
        {layar === "pulihkan" && (
          <>
            <h2 className="card-title">Panggil identitasmu kembali</h2>
            <p className="muted">
              Kalau dulu kamu mengamankannya dengan sidik jari, tempelkan jarimu
              — identitas dan kodemu akan kembali persis seperti semula.
            </p>

            {galat && <p className="galat">{galat}</p>}

            <div className="actions">
              <button
                className="btn primary"
                onClick={pulihkanDenganSidikJari}
                disabled={sedangKerja || adaSidikJari === false}
              >
                {sedangKerja ? "Menunggu jarimu…" : "Buka dengan sidik jari"}
              </button>
              <button
                className="btn ghost"
                onClick={() => setLayar("welcome")}
                disabled={sedangKerja}
              >
                Kembali
              </button>
            </div>

            <p className="hint" style={{ marginTop: "16px" }}>
              Punya berkas kunci?{" "}
              <button
                type="button"
                className="tautan"
                onClick={() => inputBerkas.current?.click()}
                disabled={sedangKerja}
              >
                Pilih berkasnya
              </button>
              <input
                ref={inputBerkas}
                type="file"
                accept="application/json,.json"
                hidden
                onChange={(e) => void pulihkanDariBerkas(e.target.files?.[0])}
              />
            </p>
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
                {/* Sengaja TIDAK ada butir "diamankan dengan sidik jari" di
                    sini. Daftar ini soal kemampuan aplikasi, sedangkan status
                    jalan pulang berbeda-beda tiap identitas — kalau keduanya
                    dicampur, halaman bisa bilang "diamankan" tepat di atas
                    peringatan "belum punya jalan pulang". Ketahuan saat uji
                    30 Juli 2026. */}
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

              {/* ══ SATU BLOK "JALAN PULANG" YANG SELALU SAMA DI SEMUA
                     PERANGKAT ══

                  Dua kesalahan yang diperbaiki di sini, 30 Juli 2026, setelah
                  Beye mencari tombol sidik jari di HP-nya dan tidak
                  menemukannya:

                  1. Tombol "Amankan dengan sidik jari" dulu HANYA muncul
                     kalau identitas belum punya jalan pulang sama sekali.
                     Begitu Beye memulihkan Jali lewat berkas kunci, aplikasi
                     menganggap urusan selesai lalu menyembunyikan tombolnya —
                     jalan buntu, PERSIS kesalahan 29 Juli yang sudah pernah
                     diperbaiki lalu terulang. Sekarang tombolnya selalu ada
                     selama sidik jari belum aktif.

                  2. Tampilan diam-diam berbeda antara HP dan laptop, karena
                     mengikuti kemampuan perangkat tanpa pernah menjelaskan
                     apa pun. Dari sisi pengguna itu terlihat seperti aplikasi
                     yang tidak konsisten. Sekarang perbedaannya DIKATAKAN,
                     bukan disembunyikan. */}
              <div style={{ marginTop: "16px" }}>
                <p className="section-label">Jalan pulang</p>

                {identitas.caraPulih === "sidikJari" ? (
                  <p className="muted" style={{ fontSize: "14px" }}>
                    <strong>Aman.</strong> Sidik jarimu bisa memanggil identitas
                    ini kembali di perangkat lain.
                  </p>
                ) : identitas.caraPulih === "berkas" ? (
                  <p className="muted" style={{ fontSize: "14px" }}>
                    Sekarang identitas ini bergantung pada{" "}
                    <strong>berkas kunci</strong> yang kamu simpan sendiri.
                    Berfungsi, tapi berkas gampang terhapus dan gampang terbaca
                    orang lain kalau perangkatnya dipakai bergantian.
                  </p>
                ) : (
                  <p className="muted" style={{ fontSize: "14px" }}>
                    <strong>Identitas ini belum punya jalan pulang.</strong>{" "}
                    Kalau data situs di browser ini dibersihkan atau
                    perangkatmu hilang, identitasmu ikut hilang dan tidak ada
                    yang bisa mengembalikannya.
                  </p>
                )}

                <div className="actions" style={{ marginTop: "12px" }}>
                  {adaSidikJari !== false && identitas.caraPulih !== "sidikJari" && (
                    <button
                      className="btn primary small"
                      onClick={mulaiAmankan}
                      disabled={adaSidikJari === null}
                    >
                      {adaSidikJari === null
                        ? "Memeriksa perangkat…"
                        : "Amankan dengan sidik jari"}
                    </button>
                  )}
                  <button className="btn ghost small" onClick={simpanBerkasKunci}>
                    {berkasBaruSiap
                      ? "Berkas kunci tersimpan ✓"
                      : "Simpan berkas kunci"}
                  </button>
                </div>

                {/* Kenapa perangkat ini berbeda dari perangkat lain milikmu —
                    dikatakan terus terang, bukan dibiarkan jadi teka-teki. */}
                {adaSidikJari === false && (
                  <p className="hint">
                    Perangkat ini <strong>tidak mendukung pengaman sidik jari</strong>,
                    jadi tombolnya tidak muncul di sini — di perangkat lain milikmu
                    mungkin muncul. Penyebab yang paling sering: layar HP belum
                    dikunci dengan PIN/pola/sidik jari, atau halaman ini dibuka
                    dari dalam aplikasi lain (misalnya link yang diketuk di
                    WhatsApp). Coba buka lewat browser Chrome/Safari langsung.
                  </p>
                )}

                <p className="hint">
                  Berkas kunci berguna untuk memindahkan identitas ini ke browser
                  atau alamat lain, dan sebagai cadangan tambahan. Berkasnya
                  setara kunci rumah: siapa pun yang membukanya menjadi kamu.
                </p>
              </div>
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
                    {identitas.caraPulih === "sidikJari"
                      ? " Karena jalan pulangmu aktif, kamu masih bisa memanggilnya kembali dengan sidik jari di HP mana pun."
                      : identitas.caraPulih === "berkas"
                      ? " Kamu masih bisa memanggilnya kembali lewat berkas kunci yang kamu simpan."
                      : " Identitas ini belum punya jalan pulang, jadi setelah dihapus tidak bisa dipanggil kembali."}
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
