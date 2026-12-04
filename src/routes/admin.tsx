import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useStore, STATUSES, updateStatus, fmtDate, type Status } from "@/lib/store";
import { PageHeader, StatusBadge, card } from "@/components/app";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — TraceBeasiswa" },
      { name: "description", content: "Kelola pengajuan bantuan, ubah status, dan lihat riwayat aktivitas." },
      { property: "og:title", content: "Admin — TraceBeasiswa" },
      { property: "og:description", content: "Dashboard operator kampus untuk mengelola bantuan pendidikan." },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { aids, activity } = useStore();
  const [sel, setSel] = useState(aids[0]!.id);
  const [st, setSt] = useState<Status>("Diverifikasi");
  const [note, setNote] = useState("");
  const cur = aids.find((a) => a.id === sel)!;

  const [err, setErr] = useState("");
  const save = () => {
    if (!cur) return setErr("Pilih ID bantuan.");
    if (st === cur.status) return setErr("Status baru sama dengan status saat ini.");
    if (cur.status === "Selesai" || cur.status === "Ditolak") return setErr(`Bantuan berstatus ${cur.status} tidak dapat diubah lagi.`);
    if (st === "Ditolak" && note.trim().length < 10) return setErr("Alasan penolakan wajib diisi (minimal 10 karakter).");
    if (note.length > 200) return setErr("Catatan maksimal 200 karakter.");
    setErr("");
    updateStatus(sel, st, note);
    setNote("");
    toast.success(`${sel} diperbarui ke ${st}`);
  };

  return (
    <>
      <PageHeader title="Dashboard Admin" desc="Mode operator kampus (demo, tanpa login). Perubahan hanya tersimpan sementara sampai halaman dimuat ulang." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className={`${card} space-y-3 lg:col-span-1`}>
          <h2 className="font-semibold">Ubah Status</h2>
          <select value={sel} onChange={(e) => { setSel(e.target.value); setErr(""); }} className="w-full rounded-lg border bg-card px-3 py-2 text-sm">
            {aids.map((a) => <option key={a.id}>{a.id}</option>)}
          </select>
          <p className="text-sm">Status saat ini: <StatusBadge status={cur.status} /></p>
          <select value={st} onChange={(e) => setSt(e.target.value as Status)} className="w-full rounded-lg border bg-card px-3 py-2 text-sm">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Catatan (opsional)"
            className={`w-full rounded-lg border bg-card px-3 py-2 text-sm ${err ? "border-destructive" : ""}`} />
          {err && <p className="text-xs font-medium text-destructive">{err}</p>}
          <button onClick={save} className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">Simpan Perubahan</button>
          <p className="text-xs text-muted-foreground">Status "Disalurkan" otomatis membuat bukti simulasi (hash & QR).</p>
        </div>
        <div className={`${card} lg:col-span-2`}>
          <h2 className="mb-3 font-semibold">Riwayat Aktivitas</h2>
          <ul className="max-h-80 space-y-3 overflow-y-auto">
            {activity.map((a, i) => (
              <li key={i} className="flex justify-between gap-3 border-b pb-2 text-sm last:border-0">
                <span>{a.text}<span className="block text-xs text-muted-foreground">{a.actor}</span></span>
                <span className="shrink-0 text-xs text-muted-foreground">{fmtDate(a.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`${card} mt-6 overflow-x-auto p-0`}>
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <tr>{["ID", "Program", "Status", "Riwayat", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {aids.map((a) => (
              <tr key={a.id} className={`border-t ${a.id === sel ? "bg-accent/10" : ""}`}>
                <td className="px-4 py-2 font-mono font-semibold">{a.id}</td>
                <td className="px-4 py-2">{a.program}</td>
                <td className="px-4 py-2"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-2 text-muted-foreground">{a.history.length} tahap</td>
                <td className="space-x-3 px-4 py-2 text-right">
                  <button onClick={() => setSel(a.id)} className="font-semibold text-primary hover:underline">Pilih</button>
                  <Link to="/bantuan/$id" params={{ id: a.id }} className="text-muted-foreground hover:underline">Lihat</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
