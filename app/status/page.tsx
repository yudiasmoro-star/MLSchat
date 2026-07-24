// Halaman cek fondasi (Tahap 0). Dipindah ke /status.
// Menampilkan status ketiga pilar: Kode, Hosting, dan Database.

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
    <main className="card">
      <div className="logo">
        MLS<span>chat</span>
      </div>
      <p className="tagline">Status fondasi — Kode, Hosting, Database.</p>

      <div className="status">
        <div className="row">
          <span className="dot ok" />
          <div>
            <div className="label">Kode (GitHub)</div>
            <div className="sub">Halaman ini berasal dari repo MLSchat</div>
          </div>
        </div>

        <div className="row">
          <span className="dot ok" />
          <div>
            <div className="label">Hosting (Vercel)</div>
            <div className="sub">Halaman ini sedang kamu buka dari internet</div>
          </div>
        </div>

        <div className="row">
          <span className={`dot ${supa.ok ? "ok" : "pending"}`} />
          <div>
            <div className="label">Database (Supabase)</div>
            <div className="sub">{supa.detail}</div>
          </div>
        </div>
      </div>

      <p className="foot">Halaman diagnosa. Aplikasi ada di halaman utama.</p>
    </main>
  );
}
