import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, XCircle, Upload } from "lucide-react";
import { useStore, fmtDate, logActivity } from "@/lib/store";
import { toast } from "sonner";
import { PageHeader, SimNotice, SimLabel, card } from "@/components/app";

export const Route = createFileRoute("/verifikasi")({
  validateSearch: (s: Record<string, unknown>): { id?: string | undefined } => ({ id: typeof s["id"] === "string" ? (s["id"] as string) : undefined }),
  head: () => ({
    meta: [
      { title: "Verifikasi Bukti — TraceBeasiswa" },
      { name: "description", content: "Periksa kesesuaian bukti penyaluran dengan catatan hash sistem (simulasi blockchain)." },
      { property: "og:title", content: "Verifikasi Bukti — TraceBeasiswa" },
      { property: "og:description", content: "Verifikasi bukti penyaluran dengan hash dan QR Code." },
    ],
  }),
  component: Verify,
});

async function sha256(buf: ArrayBuffer) {
  const d = await crypto.subtle.digest("SHA-256", buf);
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function Verify() {
  const search = Route.useSearch();
  const aids = useStore().aids.filter((a) => a.proof);
  const [id, setId] = useState(search.id ?? aids[0]?.id ?? "");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<null | { ok: boolean; hash: string; at: string }>(null);
  const aid = aids.find((a) => a.id === id);

  const [err, setErr] = useState("");
  const check = (hash: string) => {
    if (!aid?.proof) { setErr("Pilih ID bantuan yang memiliki bukti."); return; }
    const h = hash.trim().toLowerCase();
    if (!h) { setErr("Hash wajib diisi."); setResult(null); return; }
    if (!/^[0-9a-f]{64}$/.test(h)) { setErr("Format hash tidak valid: harus 64 karakter heksadesimal (0-9, a-f)."); setResult(null); return; }
    setErr("");
    const ok = hash.trim().toLowerCase() === aid.proof.hash;
    setResult({ ok, hash: hash.trim(), at: new Date().toISOString() });
    logActivity(`Memverifikasi bukti ${aid.id} — ${ok ? "cocok" : "tidak cocok"}`);
    if (ok) toast.success("Hash cocok dengan catatan sistem"); else toast.error("Hash tidak cocok");
  };
  const onFile = async (f?: File) => {
    if (!f) return;
    const h = await sha256(await f.arrayBuffer());
    setInput(h);
    check(h);
  };

  return (
    <>
      <PageHeader title="Verifikasi Bukti Penyaluran" desc="Bandingkan hash dokumen bukti dengan hash yang tercatat di sistem." />
      <SimNotice />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className={`${card} space-y-4`}>
          <label className="block text-sm font-medium">ID Bantuan
            <select value={id} onChange={(e) => { setId(e.target.value); setResult(null); }} className="mt-1 w-full rounded-lg border bg-card px-3 py-2">
              {aids.map((a) => <option key={a.id}>{a.id}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Hash dokumen (SHA-256)
            <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} placeholder="Tempel hash bukti di sini…"
              className={`mt-1 w-full rounded-lg border bg-card px-3 py-2 font-mono text-xs ${err ? "border-destructive" : ""}`} />
          </label>
          {err && <p className="text-xs font-medium text-destructive">{err}</p>}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => check(input)} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Periksa Hash</button>
            <button onClick={() => { if (aid?.proof) { setInput(aid.proof.hash); check(aid.proof.hash); } }} className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">Demo: bukti asli</button>
            <button onClick={() => { const orig = aid?.proof?.hash ?? ""; const rep = orig[0] === "f" ? "e" : "f"; const h = rep + orig.slice(1); setInput(h); check(h); }} className="rounded-lg border px-4 py-2 text-sm font-semibold">Demo: bukti diubah</button>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold">
              <Upload className="h-4 w-4" /> Unggah file
              <input type="file" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            </label>
          </div>
          {result && (
            <div className={`rounded-lg border p-4 ${result.ok ? "border-success/40 bg-success/10" : "border-destructive/40 bg-destructive/10"}`}>
              <div className="flex items-center gap-2 font-semibold">
                {result.ok ? <CheckCircle2 className="text-success" /> : <XCircle className="text-destructive" />}
                {result.ok ? "Hash cocok dengan catatan sistem" : "Hash tidak cocok — bukti mungkin berbeda/diubah"}
              </div>
              <div className="mt-2 space-y-1 font-mono text-[11px]">
                <p><span className="font-sans text-muted-foreground">Hash diperiksa:</span><br /><span className="break-all">{result.hash}</span></p>
                <p><span className="font-sans text-muted-foreground">Hash contoh tercatat:</span><SimLabel /><br /><span className="break-all">{aid?.proof?.hash}</span></p>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Diperiksa {fmtDate(result.at)}. Hasil ini hanya menunjukkan kesesuaian dokumen dengan catatan, bukan konfirmasi dana telah diterima.</p>
            </div>
          )}
        </div>
        {aid?.proof && (
          <div className={`${card} space-y-3 text-sm`}>
            <h2 className="font-semibold">Catatan Sistem <SimLabel /></h2>
            <div className="flex flex-col items-center gap-2 rounded-lg border p-4"><SimLabel /><QRCodeSVG value={`TRACEBEASISWA|${aid.id}|${aid.proof.hash}`} size={160} /></div>
            <p><span className="text-muted-foreground">Hash contoh tercatat:</span><SimLabel /><br /><code className="break-all font-mono text-xs">{aid.proof.hash}</code></p>
            <p><span className="text-muted-foreground">ID transaksi blockchain:</span><SimLabel /><br /><code className="break-all font-mono text-xs">{aid.proof.txId}</code></p>
            <p><span className="text-muted-foreground">Waktu pencatatan:</span> {fmtDate(aid.proof.recordedAt)}</p>
            <p className="text-xs text-muted-foreground">Yang dicatat hanya ID bantuan & hash — tanpa nama, NIM, NIK, rekening, atau dokumen pribadi.</p>
          </div>
        )}
      </div>
    </>
  );
}
