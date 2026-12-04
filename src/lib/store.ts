import { useSyncExternalStore } from "react";

export const STATUSES = [
  "Diajukan",
  "Diverifikasi",
  "Disetujui",
  "Menunggu Penyaluran",
  "Disalurkan",
  "Selesai",
  "Ditolak",
] as const;
export type Status = (typeof STATUSES)[number];

export type HistoryItem = { status: Status; at: string; by: string; note: string };
export type Proof = { hash: string; txId: string; block: number; recordedAt: string };
export type Aid = {
  id: string;
  pseudonym: string; // kode anonim, bukan nama asli
  program: string;
  faculty: string;
  amount: number;
  status: Status;
  history: HistoryItem[];
  proof?: Proof;
};
export type Activity = { at: string; actor: string; text: string };

const hex = (seed: number, len = 64) => {
  let s = seed * 9301 + 49297;
  let out = "";
  for (let i = 0; i < len; i++) {
    s = (s * 9301 + 49297) % 233280;
    out += Math.floor((s / 233280) * 16).toString(16);
  }
  return out;
};

const programs = ["KIP Kuliah", "Beasiswa Prestasi", "Bantuan UKT", "Beasiswa Riset", "Bantuan Bencana"];
const faculties = ["Teknik", "Ekonomi", "Hukum", "MIPA", "Kedokteran", "FISIP"];
const flow: Status[] = ["Diajukan", "Diverifikasi", "Disetujui", "Menunggu Penyaluran", "Disalurkan", "Selesai"];

function makeAid(i: number): Aid {
  const rejected = i % 9 === 4;
  const depth = rejected ? 2 : (i * 7) % 6;
  const base = new Date(2026, 7, 1 + i).getTime();
  const history: HistoryItem[] = [];
  for (let k = 0; k <= depth; k++) {
    history.push({
      status: flow[k]!,
      at: new Date(base + k * 3 * 86400000).toISOString(),
      by: k === 0 ? "Mahasiswa" : "Operator Kampus",
      note: k === 0 ? "Pengajuan diterima sistem." : `Status diperbarui ke ${flow[k]}.`,
    });
  }
  if (rejected)
    history.push({
      status: "Ditolak",
      at: new Date(base + 9 * 86400000).toISOString(),
      by: "Pengelola Program",
      note: "Dokumen pendukung tidak memenuhi syarat (data sintetis).",
    });
  const status = history[history.length - 1]!.status;
  const aid: Aid = {
    id: `TB-2026-${String(101 + i).padStart(4, "0")}`,
    pseudonym: `MHS-${hex(i + 3, 6).toUpperCase()}`,
    program: programs[i % programs.length]!,
    faculty: faculties[i % faculties.length]!,
    amount: [2400000, 3500000, 5000000, 1800000, 7500000][i % 5]!,
    status,
    history,
  };
  if (status === "Disalurkan" || status === "Selesai") aid.proof = makeProof(i, history[4]!.at);
  return aid;
}

function makeProof(seed: number, at: string): Proof {
  return { hash: hex(seed + 77), txId: "0xSIM" + hex(seed + 501, 36), block: 184000 + seed * 13, recordedAt: at };
}

let state = {
  aids: Array.from({ length: 18 }, (_, i) => makeAid(i)),
  activity: [
    { at: new Date(2026, 9, 8, 14, 12).toISOString(), actor: "Operator Kampus", text: "Memperbarui TB-2026-0105 ke Disalurkan" },
    { at: new Date(2026, 9, 7, 9, 30).toISOString(), actor: "Auditor", text: "Memverifikasi bukti TB-2026-0103 — cocok" },
    { at: new Date(2026, 9, 6, 16, 2).toISOString(), actor: "Pengelola Program", text: "Menolak TB-2026-0105 (dokumen tidak lengkap)" },
  ] as Activity[],
};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function useStore() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
    () => state,
  );
}

export function updateStatus(id: string, status: Status, note: string) {
  const at = new Date().toISOString();
  state = {
    aids: state.aids.map((a, idx) => {
      if (a.id !== id) return a;
      const next: Aid = {
        ...a,
        status,
        history: [...a.history, { status, at, by: "Operator Kampus", note: note || `Status diperbarui ke ${status}.` }],
      };
      if ((status === "Disalurkan" || status === "Selesai") && !next.proof) next.proof = makeProof(idx + 1000, at);
      return next;
    }),
    activity: [{ at, actor: "Operator Kampus", text: `Memperbarui ${id} ke ${status}` }, ...state.activity],
  };
  emit();
}

export function logActivity(text: string, actor = "Auditor") {
  state = { ...state, activity: [{ at: new Date().toISOString(), actor, text }, ...state.activity] };
  emit();
}

export const rupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
export const fmtDate = (s: string) => new Date(s).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
