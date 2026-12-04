import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { LayoutDashboard, ListChecks, ShieldCheck, Settings2, Menu, X, Link2 } from "lucide-react";
import type { Status } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/bantuan", label: "Daftar Bantuan", icon: ListChecks },
  { to: "/verifikasi", label: "Verifikasi Bukti", icon: ShieldCheck },
  { to: "/admin", label: "Admin", icon: Settings2 },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-sidebar text-sidebar-foreground transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center gap-2 px-6 py-6">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Link2 className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold leading-tight text-sidebar-accent-foreground">TraceBeasiswa</p>
            <p className="text-xs opacity-70">Lacak & verifikasi bantuan</p>
          </div>
        </div>
        <nav className="space-y-1 px-3">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              activeOptions={{ exact: n.to === "/" }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-primary font-semibold" }}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="absolute inset-x-3 bottom-4 rounded-lg border border-sidebar-border p-3 text-xs opacity-80">
          Prototype tugas kuliah. Semua data adalah <b>data sintetis</b>.
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-foreground/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-card/90 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
          <span className="font-bold text-primary">TraceBeasiswa</span>
        </header>
        <main className="mx-auto max-w-6xl p-4 sm:p-8">
          <div className="mb-4 rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-xs sm:text-sm">
            <b>Mode demo:</b> data sintetis disimpan sementara di memori browser, belum memakai database permanen. Perubahan akan hilang setelah halaman dimuat ulang.
          </div>
          {children}
        </main>
        <Toaster richColors position="top-right" />
      </div>
    </div>
  );
}

const statusStyle: Record<Status, string> = {
  Diajukan: "bg-muted text-muted-foreground",
  Diverifikasi: "bg-accent/20 text-accent-foreground",
  Disetujui: "bg-primary/10 text-primary",
  "Menunggu Penyaluran": "bg-warning/20 text-foreground",
  Disalurkan: "bg-success/15 text-success",
  Selesai: "bg-success text-primary-foreground",
  Ditolak: "bg-destructive/15 text-destructive",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", statusStyle[status])}>
      {status}
    </span>
  );
}

export function PageHeader({ title, desc, children }: { title: string; desc?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">{title}</h1>
        {desc && <p className="mt-1 text-sm text-muted-foreground">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

export function SimNotice() {
  return (
    <div className="rounded-lg border border-warning/50 bg-warning/10 p-3 text-sm">
      <b>⚠ Simulasi blockchain.</b> Hash, QR Code, dan ID transaksi di halaman ini adalah data dummy, bukan transaksi
      blockchain sungguhan. Kecocokan hash hanya menunjukkan bukti sesuai catatan sistem — bukan jaminan bahwa bantuan
      benar-benar telah diterima.
    </div>
  );
}

export const card = "rounded-xl border bg-card p-5 shadow-sm";

export function SimLabel() {
  return <span className="ml-1 inline-block rounded bg-warning px-1.5 py-0.5 align-middle text-[10px] font-bold tracking-wider text-foreground">SIMULASI</span>;
}

const FLOW: Status[] = ["Diajukan", "Diverifikasi", "Disetujui", "Menunggu Penyaluran", "Disalurkan", "Selesai"];

export function StatusStepper({ status, reached }: { status: Status; reached: Status[] }) {
  const rejected = status === "Ditolak";
  const curIdx = rejected ? -1 : FLOW.indexOf(status);
  const lastOk = rejected ? Math.max(...reached.map((r) => FLOW.indexOf(r))) : curIdx;
  const steps: { s: Status; state: "done" | "current" | "todo" | "rejected" }[] = FLOW.map((s, i) => ({
    s,
    state: i < lastOk || (rejected && i === lastOk) ? "done" : i === curIdx ? (s === "Selesai" ? "done" : "current") : "todo",
  }));
  if (rejected) steps.splice(lastOk + 1, FLOW.length, { s: "Ditolak", state: "rejected" });
  return (
    <ol className="flex flex-col gap-3 sm:flex-row sm:gap-0">
      {steps.map((st, i) => (
        <li key={st.s} className="flex items-center gap-3 sm:flex-1 sm:flex-col sm:text-center">
          <div className="flex items-center sm:w-full">
            <div className={cn("hidden h-0.5 flex-1 sm:block", i === 0 ? "invisible" : st.state === "todo" ? "bg-border" : "bg-primary")} />
            <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold",
              st.state === "done" && "border-primary bg-primary text-primary-foreground",
              st.state === "current" && "border-accent bg-accent text-accent-foreground ring-4 ring-accent/30",
              st.state === "todo" && "border-border bg-card text-muted-foreground",
              st.state === "rejected" && "border-destructive bg-destructive text-primary-foreground")}>
              {st.state === "rejected" ? "✕" : st.state === "done" ? "✓" : i + 1}
            </span>
            <div className={cn("hidden h-0.5 flex-1 sm:block", i === steps.length - 1 ? "invisible" : steps[i + 1]!.state === "todo" ? "bg-border" : "bg-primary")} />
          </div>
          <span className={cn("text-xs font-medium sm:mt-2", st.state === "todo" && "text-muted-foreground", st.state === "rejected" && "text-destructive")}>{st.s}</span>
        </li>
      ))}
    </ol>
  );
}
