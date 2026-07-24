"use client";

// MLSchat — Tahap 2: obrolan berdua yang TERKUNCI.
//
// Alur satu pesan:
//   1. Teks dikunci di perangkat ini (lihat app/lib/kripto.ts).
//   2. Yang dikirim ke server hanya hasil kuncian — server tidak punya
//      kunci pembukanya.
//   3. Di perangkat lawan bicara, pesan dibuka kembali.
//
// Pengirim SELALU ikut jadi penerima saat mengunci; kalau tidak, ia tidak
// bisa membaca ulang pesannya sendiri.
//
// Panel "lihat apa yang tersimpan di server" sengaja dipertahankan — sekarang
// ia memperlihatkan sandi acak, bukan lagi teks terbaca. Itu buktinya.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ambilIdentitas, type Identitas } from "../lib/identity";
import { ambilKlien, ruangBerdua } from "../lib/supabase";
import { bukaPesan, kunciPesan, kunciPublikDariSeed } from "../lib/kripto";

type BarisPesan = {
  id: number;
  ruang: string;
  pengirim: string;
  isi: string; // yang tersimpan di server — sudah terkunci
  dikirim_pada: string;
};

type PesanTampil = BarisPesan & {
  teks: string | null; // hasil buka; null kalau gagal
  gagal?: string;
};

/** Ubah pesan galat teknis jadi kalimat yang bisa dipahami tanpa jargon. */
function jelaskanGalat(e: unknown): string {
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
      "Tabel pesannya belum dibuat di Supabase. Jalankan sekali isi berkas " +
      "supabase/skema-tahap2.sql di SQL Editor Supabase, lalu buka ulang halaman ini."
    );
  }
  if (/kunci_publik|column .* does not exist/i.test(pesan)) {
    return (
      "Rancangan tabelnya masih versi lama. Jalankan ulang isi berkas " +
      "supabase/skema-tahap2.sql di SQL Editor Supabase."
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
  const [pesan, setPesan] = useState<PesanTampil[]>([]);
  const [draf, setDraf] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [tersambung, setTersambung] = useState(false);
  const [kirimSedangJalan, setKirimSedangJalan] = useState(false);
  const [lihatMentah, setLihatMentah] = useState(false);
  const [kodeTersalin, setKodeTersalin] = useState(false);
  const [kunciTeman, setKunciTeman] = useState<string | null>(null);
  const [namaTeman, setNamaTeman] = useState<string | null>(null);
  const [menungguTeman, setMenungguTeman] = useState(false);

  const bawah = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIdentitas(ambilIdentitas());
    setSiap(true);
  }, []);

  useEffect(() => {
    bawah.current?.scrollIntoView({ block: "end" });
  }, [pesan.length]);

  /** Buka satu baris dari server jadi teks yang bisa dibaca. */
  const bukaBaris = useCallback(
    async (baris: BarisPesan, seedHex: string): Promise<PesanTampil> => {
      try {
        return { ...baris, teks: await bukaPesan(baris.isi, seedHex) };
      } catch (e) {
        return {
          ...baris,
          teks: null,
          gagal: e instanceof Error ? e.message : "tidak bisa dibuka",
        };
      }
    },
    []
  );

  const tambahTanpaGanda = useCallback((baru: PesanTampil) => {
    setPesan((lama) =>
      lama.some((p) => p.id === baru.id)
        ? lama
        : [...lama, baru].sort((a, b) => a.id - b.id)
    );
  }, []);

  useEffect(() => {
    if (!ruang || !identitas) return;

    let batal = false;
    let lepas: (() => void) | null = null;

    (async () => {
      try {
        const klien = await ambilKlien();
        const kodeLawan = ruang
          .split("~")
          .find((k) => k !== identitas.kodePublik)!;
        const pubKita = kunciPublikDariSeed(identitas.seedHex);

        // Umumkan kunci publik kita supaya teman bisa mengunci pesan untuk kita.
        // Yang diumumkan hanya kunci PEMBUKA GEMBOK — bukan kunci rahasia.
        await klien.from("profil").upsert(
          {
            kode_publik: identitas.kodePublik,
            nickname: identitas.nickname,
            kunci_publik: pubKita,
          },
          { onConflict: "kode_publik" }
        );

        // Ambil kunci publik lawan bicara.
        const { data: profilTeman, error: galatProfil } = await klien
          .from("profil")
          .select("nickname, kunci_publik")
          .eq("kode_publik", kodeLawan)
          .maybeSingle();

        if (galatProfil) throw galatProfil;
        if (batal) return;

        setNamaTeman(profilTeman?.nickname ?? null);
        setKunciTeman(profilTeman?.kunci_publik ?? null);
        setMenungguTeman(!profilTeman?.kunci_publik);

        const { data, error } = await klien
          .from("pesan")
          .select("*")
          .eq("ruang", ruang)
          .order("dikirim_pada", { ascending: true })
          .limit(200);

        if (error) throw error;
        if (batal) return;

        const dibuka = await Promise.all(
          ((data as BarisPesan[]) ?? []).map((b) =>
            bukaBaris(b, identitas.seedHex)
          )
        );
        if (batal) return;
        setPesan(dibuka);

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
            async (muatan) => {
              const baris = muatan.new as BarisPesan;
              tambahTanpaGanda(await bukaBaris(baris, identitas.seedHex));
            }
          )
          .subscribe((status) => {
            if (!batal) setTersambung(status === "SUBSCRIBED");
          });

        lepas = () => klien.removeChannel(kanal);
      } catch (e) {
        if (!batal) setGalat(jelaskanGalat(e));
      }
    })();

    return () => {
      batal = true;
      setTersambung(false);
      if (lepas) lepas();
    };
  }, [ruang, identitas, bukaBaris, tambahTanpaGanda]);

  function mulaiObrolan() {
    const kode = kodeTeman.trim().toUpperCase();
    if (!identitas || kode.length < 4) return;
    if (kode === identitas.kodePublik) {
      setGalat("Itu kodemu sendiri. Masukkan kode temanmu.");
      return;
    }
    setGalat(null);
    setPesan([]);
    setKunciTeman(null);
    setNamaTeman(null);
    setRuang(ruangBerdua(identitas.kodePublik, kode));
  }

  async function kirim() {
    const isi = draf.trim();
    if (!isi || !ruang || !identitas || kirimSedangJalan) return;
    if (!kunciTeman) {
      setGalat(
        "Belum bisa mengunci: temanmu belum pernah membuka halaman ini, " +
          "jadi kunci gemboknya belum ada. Minta dia membuka /chat sekali."
      );
      return;
    }

    setKirimSedangJalan(true);
    setDraf("");
    try {
      const pubKita = kunciPublikDariSeed(identitas.seedHex);
      // Dikunci untuk teman DAN untuk diri sendiri, supaya kita masih bisa
      // membaca ulang pesan kita sendiri nanti.
      const terkunci = await kunciPesan(isi, [kunciTeman, pubKita]);

      const klien = await ambilKlien();
      const { data, error } = await klien
        .from("pesan")
        .insert({ ruang, pengirim: identitas.kodePublik, isi: terkunci })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        tambahTanpaGanda(await bukaBaris(data as BarisPesan, identitas.seedHex));
      }
      setGalat(null);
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
            Buat identitas dulu di halaman utama, baru bisa mengobrol.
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
          <span className="chip quiet">obrolan berdua</span>
        </header>

        {!ruang ? (
          <>
            <h2 className="card-title">Mulai mengobrol</h2>
            <p className="muted">
              Buka halaman ini juga di perangkat lain, lalu tukar kode di bawah.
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
                  {namaTeman ? (
                    <>Ruang dengan {namaTeman}</>
                  ) : (
                    <>
                      Ruang dengan{" "}
                      <strong>
                        {ruang
                          .split("~")
                          .find((k) => k !== identitas.kodePublik)}
                      </strong>
                    </>
                  )}
                </div>
                <div className="ruang-status">
                  {kunciTeman
                    ? tersambung
                      ? "terkunci · tersambung langsung"
                      : "terkunci · menyambungkan…"
                    : "menunggu kunci temanmu"}
                </div>
              </div>
              <button
                className="btn ghost small"
                onClick={() => {
                  setRuang(null);
                  setPesan([]);
                  setGalat(null);
                  setMenungguTeman(false);
                }}
              >
                Keluar ruang
              </button>
            </div>

            {menungguTeman && (
              <p className="note">
                <strong>Belum bisa mengirim.</strong> Temanmu belum pernah
                membuka halaman obrolan, jadi kunci gemboknya belum tersedia di
                server. Minta dia membuka MLSchat sekali, lalu masuk ulang ke
                ruang ini.
              </p>
            )}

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
                  <span className="gelembung-isi">
                    {p.teks ?? (
                      <em className="gagal-buka">
                        (tidak bisa dibuka di perangkat ini)
                      </em>
                    )}
                  </span>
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
                placeholder={
                  kunciTeman ? "Tulis pesan…" : "Menunggu kunci temanmu…"
                }
                value={draf}
                disabled={!kunciTeman}
                onChange={(e) => setDraf(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && kirim()}
              />
              <button
                className="btn primary"
                onClick={kirim}
                disabled={!draf.trim() || kirimSedangJalan || !kunciTeman}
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
                <>
                  <div className="reveal-box">
                    {pesan.length === 0
                      ? "(masih kosong)"
                      : pesan.map((p) => p.isi).join("\n\n")}
                  </div>
                  <p className="hint">
                    Itulah seluruh isi database untuk ruang ini. Tidak ada satu
                    kata pun dari pesanmu di sana — yang tersimpan hanya hasil
                    kuncian. Kunci pembukanya tidak pernah keluar dari
                    perangkatmu.
                  </p>
                </>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
