import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { useStore, STATUSES, rupiah } from "@/lib/store";
import { PageHeader, StatusBadge, card } from "@/components/app";

export const Route = createFileRoute("/bantuan/")({
  head: () => ({
    meta: [
      { title: "Daftar Bantuan — TraceBeasiswa" },
      { name: "description", content: "Cari dan lacak status setiap bantuan pendidikan berdasarkan ID bantuan." },
      { property: "og:title", content: "Daftar Bantuan — TraceBeasiswa" },
      { property: "og:description", content: "Cari dan lacak status bantuan pendidikan." },
    ],
  }),
  component: List,
});

function List() {
  const { aids } = useStore();
  const [q, setQ] = useState("");
  const [st, setSt] = useState("Semua");
  const rows = aids.filter(
    (a) => (st === "Semua" || a.status === st) && (a.id + a.program + a.pseudonym).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <PageHeader title="Daftar Bantuan" desc="Identitas mahasiswa ditampilkan sebagai kode anonim." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari ID bantuan, program, atau kode…"
            className="w-full rounded-lg border bg-card py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select value={st} onChange={(e) => setSt(e.target.value)} className="rounded-lg border bg-card px-3 py-2 text-sm">
          <option>Semua</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className={`${card} overflow-x-auto p-0`}>
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted text-left text-xs uppercase text-muted-foreground">
            <tr>{["ID Bantuan", "Kode Mahasiswa", "Program", "Nominal", "Status", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-t hover:bg-muted/50">
                <td className="px-4 py-3 font-mono font-semibold text-primary">{a.id}</td>
                <td className="px-4 py-3 font-mono text-xs">{a.pseudonym}</td>
                <td className="px-4 py-3">{a.program}<div className="text-xs text-muted-foreground">{a.faculty}</div></td>
                <td className="px-4 py-3">{rupiah(a.amount)}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3 text-right">
                  <Link to="/bantuan/$id" params={{ id: a.id }} className="font-semibold text-accent-foreground underline-offset-2 hover:underline">Detail →</Link>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Tidak ada data.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
