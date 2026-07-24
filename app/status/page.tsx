// Halaman cek fondasi (Tahap 0), di alamat /status.
// Menampilkan keadaan tiga pilar: Kode, Hosting, dan Database.
// Gaya mengikuti halaman utama supaya terasa satu aplikasi.

export const dynamic = "force-dynamic";

async function cekSupabase(): Promise<{ ok: boolean; detail: string }> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    const hilang = [!url && "SUPABASE_URL", !key && "SUPABASE_PUBLISHABLE_KEY"]
      .filter(Boolean)
      .join(" & ");
    return { ok: false, detail: `Belum terbaca di hosting: ${hilang}` };
  }

  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
    });
    if (res.ok) {
      return { ok: true, detail: "Tersambung — server database menyahut" };
    }
    return { ok: false, detail: `Server menjawab dengan kode ${res.status}` };
  } catch {
    return { ok: false, detail: "Tidak bisa menjangkau server database" };
  }
}

export default async function StatusPage() {
  const supa = await cekSupabase();

  return (
    <div className="wrap">
      <main className="card">
        <header className="topbar" style={{ marginBottom: "22px" }}>
          <div className="wordmark small">
            MLS<span>chat</span>
          </div>
          <span className="chip quiet">pemeriksaan fondasi</span>
        </header>

        <h2 className="card-title">Tiga pilar</h2>
        <p className="muted">
          Halaman ini memeriksa langsung, saat kamu membukanya, apakah ketiga
          bagian dasar MLSchat masih tersambung.
        </p>

        <ul className="pillars">
          <li className="pillar ok">
            <span className="pillar-dot" aria-hidden="true" />
            <div>
              <div className="pillar-name">Kode</div>
              <div className="pillar-note">
                Tersimpan di GitHub — <code>yudiasmoro-star/MLSchat</code>
              </div>
            </div>
          </li>

          <li className="pillar ok">
            <span className="pillar-dot" aria-hidden="true" />
            <div>
              <div className="pillar-name">Hosting</div>
              <div className="pillar-note">
                Halaman ini terbuka, berarti Vercel sedang melayani
              </div>
            </div>
          </li>

          <li className={`pillar ${supa.ok ? "ok" : "bad"}`}>
            <span className="pillar-dot" aria-hidden="true" />
            <div>
              <div className="pillar-name">Database</div>
              <div className="pillar-note">{supa.detail}</div>
            </div>
          </li>
        </ul>

        <div className="actions">
          <a href="/" className="btn ghost small link-quiet">
            ← Kembali ke halaman utama
          </a>
        </div>
      </main>
    </div>
  );
}
