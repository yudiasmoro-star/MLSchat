"use client";

// MLSchat — Tahap 2, bagian A: PIPA PESAN (belum ada penguncian).
//
// Yang dibuktikan halaman ini: pesan benar-benar berpindah antar perangkat
// lewat internet, dan muncul seketika tanpa memuat ulang halaman.
//
// YANG BELUM ADA: penguncian. Isi pesan masih tersimpan sebagai teks biasa
// di database. Panel "Yang dilihat server" di bawah memperlihatkan hal itu
// apa adanya — bukan untuk menakuti, tapi supaya jelas apa yang nanti
// diperbaiki oleh lapisan penguncian.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ambilIdentitas, type Identitas } from "../lib/identity";
import { ambilKlien, ruangBerdua } from "../lib/supabase";

type Pesan = {
  id: number;
  ruang: string;
  pengirim: string;
  isi: string;
  dikirim_pada: string;
};

/** Ubah pesan galat teknis jadi kalimat yang bisa dipahami tanpa jargon. */
function jelaskanGalat(e: unknown): string {
  // Supabase melempar objek biasa (bukan Error), jadi jangan andalkan
  // instanceof saja — kalau tidak, yang muncul cuma "[object Object]".
  let pesan: string;
  if (e instanceof Error) {
    pesan = e.message;
  } else if (e && typeof e === "object") {
    const o = e as { message?: unknown; code?: unknown; details?: unknown };
    pesan =
      [o.message, o.details, o.code].filter((x) => typeof x === "string").join(" · ") ||
      "Terjadi gangguan yang tidak dikenali.";
  } else {
    pesan = String(e);
  }
  if (/schema cache|does not exist|PGRST205/i.test(pesan)) {
    return (
      "Tabel pesannya belum dibuat di Supabase. Jalankan sekali isi berkas " +
      "supabase/skema-tahap2.sql di SQL Editor Supabase, lalu buka ulang halaman ini."
    );
  }
  if (/Failed to fetch|NetworkError/i.test(pesan)) {
    return "Tidak bisa menjangkau server. Cek sambungan internetmu.";
  }
  return pesan;
}

export default function ChatPage() {
  const [identitas, setIdentitas] = useState<Identitas | null>(null);
  const [siap, setSiap] = useState(false);
  const [kodeTeman, setKodeTeman] = useState("");
  const [ruang, setRuang] = useState<string | null>(null);
  const [pesan, setPesan] = useState<Pesan[]>([]);
  const [draf, setDraf] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [tersambung, setTersambung] = useState(false);
  const [kirimSedangJalan, setKirimSedangJalan] = useState(false);
  const [lihatMentah, setLihatMentah] = useState(false);
  const [kodeTersalin, setKodeTersalin] = useState(false);

  const bawah = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ada = ambilIdentitas();
    setIdentitas(ada);
    setSiap(true);
  }, []);

  useEffect(() => {
    bawah.current?.scrollIntoView({ block: "end" });
  }, [pesan.length]);

  const tambahTanpaGanda = useCallback((baru: Pesan) => {
    setPesan((lama) =>
      lama.some((p) => p.id === baru.id)
        ? lama
        : [...lama, baru].sort((a, b) => a.id - b.id)
    );
  }, []);

  // Masuk ke ruang: daftarkan diri, ambil riwayat, lalu dengarkan pesan baru.
  useEffect(() => {
    if (!ruang || !identitas) return;

    let batal = false;
    let lepas: (() => void) | null = null;

    (async () => {
      try {
        const klien = await ambilKlien();

        // Perkenalkan diri supaya lawan bicara bisa melihat nama panggilan.
        await klien.from("profil").upsert(
          {
            kode_publik: identitas.kodePublik,
            nickname: identitas.nickname,
          },
          { onConflict: "kode_publik" }
        );

        const { data, error } = await klien
          .from("pesan")
          .select("*")
          .eq("ruang", ruang)
          .order("dikirim_pada", { ascending: true })
          .limit(200);

        if (error) throw error;
        if (batal) return;
        setPesan((data as Pesan[]) ?? []);

        const kanal = klien
          .channel(`ruang:${ruang}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "pesan",
              filter: `ruang=eq.${ruang}`,
            },
            (muatan) => tambahTanpaGanda(muatan.new as Pesan)
          )
          .subscribe((status) => {
            if (!batal) setTersambung(status === "SUBSCRIBED");
          });

        lepas = () => {
          klien.removeChannel(kanal);
        };
      } catch (e) {
        if (!batal) setGalat(jelaskanGalat(e));
      }
    })();

    return () => {
      batal = true;
      setTersambung(false);
      if (lepas) lepas();
    };
  }, [ruang, identitas, tambahTanpaGanda]);

  function mulaiObrolan() {
    const kode = kodeTeman.trim().toUpperCase();
    if (!identitas || kode.length < 4) return;
    if (kode === identitas.kodePublik) {
      setGalat("Itu kodemu sendiri. Masukkan kode temanmu.");
      return;
    }
    setGalat(null);
    setPesan([]);
    setRuang(ruangBerdua(identitas.kodePublik, kode));
  }

  async function kirim() {
    const isi = draf.trim();
    if (!isi || !ruang || !identitas || kirimSedangJalan) return;

    setKirimSedangJalan(true);
    setDraf("");
    try {
      const klien = await ambilKlien();
      const { data, error } = await klien
        .from("pesan")
        .insert({ ruang, pengirim: identitas.kodePublik, isi })
        .select()
        .single();

      if (error) throw error;
      if (data) tambahTanpaGanda(data as Pesan);
    } catch (e) {
      setDraf(isi); // kembalikan tulisannya supaya tidak hilang
      setGalat(jelaskanGalat(e));
    } finally {
      setKirimSedangJalan(false);
    }
  }

  function salinKode() {
    if (!identitas) return;
    navigator.clipboard.writeText(identitas.kodePublik);
    setKodeTersalin(true);
    setTimeout(() => setKodeTersalin(false), 2000);
  }

  if (!siap) {
    return (
      <div className="wrap">
        <main className="card">
          <p className="muted">Sebentar…</p>
        </main>
      </div>
    );
  }

  if (!identitas) {
    return (
      <div className="wrap">
        <main className="card">
          <h2 className="card-title">Belum ada identitas</h2>
          <p className="muted">
            Buat identitas dulu di halaman utama, baru bisa mencoba mengobrol.
          </p>
          <div className="actions">
            <Link href="/" className="btn primary">
              Ke halaman utama
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="wrap">
      <main className="card">
        <header className="topbar" style={{ marginBottom: "18px" }}>
          <div className="wordmark small">
            MLS<span>chat</span>
          </div>
          <span className="chip quiet">uji coba pipa pesan</span>
        </header>

        <p className="note" style={{ marginTop: 0 }}>
          <strong>Ini uji coba, bukan obrolan sungguhan.</strong> Pesan di sini
          dikirim <strong>apa adanya</strong> — belum dikunci. Jangan menulis
          apa pun yang benar-benar pribadi dulu. Yang sedang dibuktikan halaman
          ini cuma satu: pesannya benar-benar sampai ke perangkat lain.
        </p>

        {!ruang ? (
          <>
            <h2 className="card-title" style={{ marginTop: "22px" }}>
              Mulai uji coba
            </h2>
            <p className="muted">
              Buka halaman ini juga di perangkat atau browser lain, lalu tukar
              kode di bawah.
            </p>

            <div className="kode-box">
              <span className="kode-label">Kodemu</span>
              <span className="kode-nilai">{identitas.kodePublik}</span>
              <button className="btn ghost small" onClick={salinKode}>
                {kodeTersalin ? "Tersalin" : "Salin"}
              </button>
            </div>

            <div className="input-group">
              <div className="input-header">
                <span className="input-label">Kode temanmu</span>
              </div>
              <input
                className="input"
                placeholder="Contoh: K7M2PQXA"
                value={kodeTeman}
                maxLength={8}
                autoCapitalize="characters"
                onChange={(e) => setKodeTeman(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && mulaiObrolan()}
              />
            </div>

            {galat && <p className="galat">{galat}</p>}

            <div className="actions">
              <button
                className="btn primary"
                onClick={mulaiObrolan}
                disabled={kodeTeman.trim().length < 4}
              >
                Masuk ke ruang
              </button>
              <Link href="/" className="btn ghost">
                Kembali
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="ruang-bar">
              <div>
                <div className="ruang-nama">
                  Ruang dengan{" "}
                  <strong>{ruang.split("~").find((k) => k !== identitas.kodePublik)}</strong>
                </div>
                <div className="ruang-status">
                  {tersambung ? "tersambung langsung" : "menyambungkan…"}
                </div>
              </div>
              <button
                className="btn ghost small"
                onClick={() => {
                  setRuang(null);
                  setPesan([]);
                  setGalat(null);
                }}
              >
                Keluar ruang
              </button>
            </div>

            <div className="pesan-kotak">
              {pesan.length === 0 && (
                <p className="pesan-kosong">
                  Belum ada pesan. Tulis sesuatu di bawah.
                </p>
              )}
              {pesan.map((p) => (
                <div
                  key={p.id}
                  className={`gelembung ${
                    p.pengirim === identitas.kodePublik ? "saya" : "dia"
                  }`}
                >
                  <span className="gelembung-isi">{p.isi}</span>
                  <span className="gelembung-jam">
                    {new Date(p.dikirim_pada).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
              <div ref={bawah} />
            </div>

            <div className="kirim-bar">
              <input
                className="input"
                placeholder="Tulis pesan uji coba…"
                value={draf}
                onChange={(e) => setDraf(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && kirim()}
              />
              <button
                className="btn primary"
                onClick={kirim}
                disabled={!draf.trim() || kirimSedangJalan}
              >
                Kirim
              </button>
            </div>

            {galat && <p className="galat">{galat}</p>}

            <div className="mentah">
              <button
                className="explainer-edit"
                onClick={() => setLihatMentah((v) => !v)}
              >
                {lihatMentah
                  ? "tutup"
                  : "lihat apa yang tersimpan di server sekarang"}
              </button>
              {lihatMentah && (
                <div className="reveal-box">
                  {pesan.length === 0
                    ? "(masih kosong)"
                    : pesan.map((p) => `${p.pengirim}: ${p.isi}`).join("\n")}
                </div>
              )}
              {lihatMentah && (
                <p className="hint">
                  Persis seperti itulah isi database saat ini — terbaca jelas.
                  Inilah yang akan berubah menjadi sandi acak begitu lapisan
                  penguncian dipasang.
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
