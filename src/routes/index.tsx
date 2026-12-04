import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, CheckCircle2, Loader, Send, ArrowRight } from "lucide-react";
import { useStore, STATUSES, fmtDate } from "@/lib/store";
import { PageHeader, StatusBadge, card } from "@/components/app";
import TanyaAI from "@/components/TanyaAI";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — TraceBeasiswa" },
      { name: "description", content: "Ringkasan status bantuan pendidikan: pengajuan, disetujui, dalam proses, dan disalurkan." },
      { property: "og:title", content: "Dashboard — TraceBeasiswa" },
      { property: "og:description", content: "Ringkasan status bantuan pendidikan secara transparan." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { aids, activity } = useStore();
  const count = (f: (s: string) => boolean) => aids.filter((a) => f(a.status)).length;
  const stats = [
    { label: "Total Pengajuan", value: aids.length, icon: FileText },
    { label: "Disetujui", value: count((s) => ["Disetujui", "Menunggu Penyaluran", "Disalurkan", "Selesai"].includes(s)), icon: CheckCircle2 },
    { label: "Dalam Proses", value: count((s) => ["Diajukan", "Diverifikasi", "Disetujui", "Menunggu Penyaluran"].includes(s)), icon: Loader },
    { label: "Sudah Disalurkan", value: count((s) => ["Disalurkan", "Selesai"].includes(s)), icon: Send },
  ];
  const max = Math.max(...STATUSES.map((s) => count((x) => x === s)), 1);

  return (
    <>
      <div className="mb-8 overflow-hidden rounded-2xl bg-hero p-6 text-primary-foreground sm:p-10">
        <p className="text-sm font-medium opacity-80">Selamat datang di</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">TraceBeasiswa</h1>
        <p className="mt-2 max-w-xl opacity-90">
          Pantau perjalanan bantuan pendidikan dari pengajuan sampai penyaluran, dan periksa bukti penyaluran dengan hash & QR Code.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/bantuan" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground">
            Lacak Bantuan <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/verifikasi" search={{}} className="rounded-lg border border-primary-foreground/40 px-4 py-2 text-sm font-semibold">
            Verifikasi Bukti
          </Link>
        </div>
      </div>

      <PageHeader title="Ringkasan" desc="Data sintetis untuk demonstrasi." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className={card}>
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <s.icon className="h-5 w-5 text-accent" />
            </div>
            <p className="mt-2 text-3xl font-bold text-primary">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className={`${card} lg:col-span-3`}>
          <h2 className="mb-4 font-semibold">Distribusi Status</h2>
          <div className="space-y-3">
            {STATUSES.map((s) => {
              const n = count((x) => x === s);
              return (
                <div key={s} className="flex items-center gap-3 text-sm">
                  <div className="w-40 shrink-0"><StatusBadge status={s} /></div>
                  <div className="h-2.5 flex-1 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${(n / max) * 100}%` }} />
                  </div>
                  <span className="w-6 text-right font-semibold">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className={`${card} lg:col-span-2`}>
          <h2 className="mb-4 font-semibold">Aktivitas Terbaru</h2>
          <ul className="space-y-3">
            {activity.slice(0, 5).map((a, i) => (
              <li key={i} className="border-l-2 border-accent pl-3 text-sm">
                <p>{a.text}</p>
                <p className="text-xs text-muted-foreground">{a.actor} · {fmtDate(a.at)}</p>
              </li>
            ))}
          </ul>
                </div>
      </div>

      <div className="mt-8">
        <TanyaAI />
      </div>
    </>
  );
}
