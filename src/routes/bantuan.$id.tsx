import { createFileRoute, Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { useStore, rupiah, fmtDate } from "@/lib/store";
import { PageHeader, StatusBadge, SimNotice, SimLabel, StatusStepper, card } from "@/components/app";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/bantuan/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Detail ${params.id} — TraceBeasiswa` },
      { name: "description", content: `Status terkini dan riwayat perubahan bantuan ${params.id}.` },
      { property: "og:title", content: `Detail ${params.id} — TraceBeasiswa` },
      { property: "og:description", content: "Timeline status bantuan pendidikan." },
    ],
  }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const aid = useStore().aids.find((a) => a.id === id);
  if (!aid) return <p>Bantuan tidak ditemukan. <Link to="/bantuan" className="underline">Kembali</Link></p>;
  return (
    <>
      <Link to="/bantuan" className="text-sm text-muted-foreground hover:underline">← Daftar Bantuan</Link>
      <PageHeader title={aid.id} desc={`${aid.program} · ${aid.faculty}`}>
        <StatusBadge status={aid.status} />
      </PageHeader>
      <div className={`${card} mb-6`}>
        <h2 className="mb-4 font-semibold">Tahapan Bantuan</h2>
        <StatusStepper status={aid.status} reached={aid.history.map((h) => h.status)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className={`${card} space-y-3 text-sm`}>
          <h2 className="font-semibold">Informasi</h2>
          {[["ID Bantuan", aid.id], ["Kode Mahasiswa", aid.pseudonym], ["Program", aid.program], ["Nominal", rupiah(aid.amount)], ["Pembaruan Terakhir", fmtDate(aid.history.at(-1)!.at)]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-2 border-b pb-2 last:border-0">
              <span className="text-muted-foreground">{k}</span><span className="text-right font-medium">{v}</span>
            </div>
          ))}
        </div>
        <div className={`${card} lg:col-span-2`}>
          <h2 className="mb-4 font-semibold">Riwayat Status</h2>
          <ol className="relative ml-2 border-l-2 border-border">
            {aid.history.map((h, i) => {
              const last = i === aid.history.length - 1;
              return (
                <li key={i} className="mb-6 ml-6 last:mb-0">
                  <span className={cn("absolute -left-[9px] mt-1 h-4 w-4 rounded-full border-2 border-card",
                    h.status === "Ditolak" ? "bg-destructive" : last ? "bg-accent ring-4 ring-accent/30" : "bg-primary")} />
                  <div className="flex flex-wrap items-center gap-2"><StatusBadge status={h.status} /><span className="text-xs text-muted-foreground">{fmtDate(h.at)}</span></div>
                  <p className="mt-1 text-sm">{h.note}</p>
                  <p className="text-xs text-muted-foreground">oleh {h.by}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {aid.proof && (
        <div className={`${card} mt-6`}>
          <h2 className="mb-3 font-semibold">Bukti Penyaluran <SimLabel /></h2>
          <div className="flex flex-col gap-5 sm:flex-row">
            <div className="self-start rounded-lg border bg-card p-3 text-center"><div className="mb-2"><SimLabel /></div><QRCodeSVG value={`TRACEBEASISWA|${aid.id}|${aid.proof.hash}`} size={130} /></div>
            <div className="min-w-0 flex-1 space-y-2 text-sm">
              <p><span className="text-muted-foreground">Hash SHA-256 contoh:</span><SimLabel /><br /><code className="break-all font-mono text-xs">{aid.proof.hash}</code></p>
              <p><span className="text-muted-foreground">ID Transaksi blockchain:</span><SimLabel /><br /><code className="break-all font-mono text-xs">{aid.proof.txId}</code></p>
              <p><span className="text-muted-foreground">Dicatat:</span> {fmtDate(aid.proof.recordedAt)} · Blok #{aid.proof.block}</p>
              <Link to="/verifikasi" search={{ id: aid.id }} className="inline-block rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground">Verifikasi bukti ini</Link>
            </div>
          </div>
          <div className="mt-4"><SimNotice /></div>
        </div>
      )}
    </>
  );
}
