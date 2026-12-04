
import { useState } from "react";



function rapikanJawaban(teks: string) {
  let hasil = teks
    .replace(/\\([*|])/g, "$1")
    .replace(/\\</g, "<")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\*\*/g, "");

  const judul = [
    "Informasi yang ditampilkan",
    "Tahapan Bantuan",
    "Riwayat Status",
    "Jika bukti tersedia",
    "Bukti (jika tersedia)",
    "Bukti (jika ada)",
    "Tombol",
  ];

  for (const kata of judul) {
    const regex = new RegExp(kata, "gi");
    hasil = hasil.replace(regex, "\n\n" + kata + "\n");
  }

  hasil = hasil
    .replace(/\s+-\s+/g, "\n- ")
    .replace(/(\d+\.\s)/g, "\n$1")
    .replace(/\s{2,}/g, " ")
    .replace(/\n\s+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return hasil;
}



export default function TanyaAI() {
  const [pertanyaan, setPertanyaan] = useState("");
  const [jawaban, setJawaban] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function kirimPertanyaan(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!pertanyaan.trim() || loading) return;

    setLoading(true);
    setJawaban("");
    setError("");

    try {
      const response = await fetch("/api/tanya", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          pertanyaan: pertanyaan.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Gagal mendapatkan jawaban AI."
        );
      }

      setJawaban(data.jawaban);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border bg-white p-5 shadow-sm space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Tanya AI</h2>
        <p className="text-sm text-gray-500">
          Ajukan pertanyaan seputar aplikasi TraceBeasiswa.
        </p>
      </div>

      <form onSubmit={kirimPertanyaan} className="space-y-3">
        <textarea
          value={pertanyaan}
          onChange={(e) => setPertanyaan(e.target.value)}
          placeholder="Contoh: Apa fungsi aplikasi TraceBeasiswa?"
          maxLength={500}
          rows={3}
          className="w-full rounded-lg border p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />

        <button
          type="submit"
          disabled={loading || !pertanyaan.trim()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "Sedang menjawab..." : "Kirim Pertanyaan"}
        </button>
      </form>

      {jawaban && (
        <div className="rounded-lg bg-blue-50 p-4">
          <p className="mb-3 font-semibold text-blue-900">
            Jawaban AI
          </p>

          <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
            {rapikanJawaban(jawaban)}
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </section>
  );
}
