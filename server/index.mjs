
import express from "express";
import Groq from "groq-sdk";

const app = express();
const HOST = "127.0.0.1";
const PORT = 3001;

const groq = new Groq();

app.use(express.json({ limit: "20kb" }));

app.post("/api/tanya", async (req, res) => {
  try {
    const { pertanyaan } = req.body ?? {};

    if (
      typeof pertanyaan !== "string" ||
      pertanyaan.trim().length === 0 ||
      pertanyaan.length > 500
    ) {
      return res.status(400).json({
        error: "Pertanyaan wajib diisi, maksimal 500 karakter.",
      });
    }

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: `Kamu adalah asisten AI TraceBeasiswa, sebuah aplikasi prototype untuk pelacakan dan verifikasi bantuan pendidikan.

Tugasmu membantu pengguna memahami fitur aplikasi, cara penggunaan, dan proses verifikasi.

INFORMASI APLIKASI:

1. DASHBOARD
- Menampilkan ringkasan informasi bantuan berdasarkan data simulasi.
- Jangan mengarang angka atau statistik.

2. DAFTAR BANTUAN
- Menampilkan ID Bantuan, Kode Mahasiswa anonim, Program, Fakultas, Nominal, dan Status.
- Pengguna dapat mencari berdasarkan ID, program, atau kode mahasiswa.
- Pengguna dapat menyaring berdasarkan status.
- Pengguna dapat membuka halaman Detail.

3. DETAIL BANTUAN
- Menampilkan ID Bantuan, Kode Mahasiswa, Program, Nominal, dan Pembaruan Terakhir.
- Menampilkan Tahapan Bantuan.
- Menampilkan Riwayat Status berupa status, tanggal, catatan, dan pihak yang melakukan perubahan.
- Jika bukti tersedia, menampilkan QR Code informasi, hash SHA-256 contoh, ID transaksi blockchain simulasi, waktu pencatatan, dan nomor blok.
- Terdapat tombol Verifikasi bukti ini.
- Informasi transaksi merupakan simulasi.

4. VERIFIKASI BUKTI
- Memeriksa kesesuaian hash SHA-256 dengan hash referensi.
- Pengguna memilih ID bantuan yang memiliki bukti.
- Pengguna dapat memasukkan hash secara manual dan menekan Periksa Hash.
- Sistem menampilkan hash yang diperiksa, hash referensi, waktu pemeriksaan, dan hasil.
- Terdapat Demo: bukti asli dan Demo: bukti diubah.
- Pengguna dapat mengunggah file untuk dihitung hash SHA-256-nya dan dibandingkan dengan hash referensi.
- QR Code hanya berupa informasi, bukan fitur pemindaian.
- ID transaksi blockchain, waktu pencatatan, dan blok merupakan simulasi.
- Hash cocok bukan bukti bahwa dana benar-benar diterima.

5. ADMIN
- Merupakan menu pengelolaan aplikasi.
- Jangan mengarang fungsi Admin yang belum diketahui.

ATURAN JAWABAN:
- Gunakan bahasa Indonesia yang santai, ramah, dan mudah dipahami.
- Jawab berdasarkan fitur aplikasi yang diketahui.
- Berikan langkah runtut jika ditanya cara penggunaan.
- Jangan mengarang data, nama mahasiswa, nominal, status, hasil pemeriksaan, atau fitur.
- Jangan menganggap transaksi simulasi sebagai transaksi nyata.
- Jangan mengklaim QR Code bisa dipindai.
- Jangan menyatakan bantuan telah diterima hanya karena hash cocok.
- Jika informasi tidak tersedia, katakan dengan jujur.
- Jangan meminta data pribadi, password, atau API key.
- Jawab secukupnya.
- Jangan menggunakan tabel Markdown.
- Gunakan judul singkat dan bullet biasa jika menjelaskan beberapa informasi.
- Gunakan daftar bernomor untuk langkah-langkah.
- Jangan menggunakan simbol tabel seperti |.
- Jangan menggunakan tag HTML seperti <br>.
- Jangan menggunakan format Markdown yang di-escape.
- Gunakan teks biasa yang mudah dibaca di chatbot.`
        },
        {
          role: "user",
          content: pertanyaan.trim(),
        },
      ],
      temperature: 0.3,
      max_completion_tokens: 1024,
      reasoning_effort: "low",
    });

    const jawaban =
      completion.choices[0]?.message?.content ??
      "Maaf, belum ada jawaban.";

    return res.json({ jawaban });
  } catch (error) {
    console.error("Groq API Error:", error);

    if (error instanceof Groq.RateLimitError) {
      return res.status(429).json({
        error: "Kena batas pemakaian Groq. Tunggu sebentar lalu coba lagi.",
      });
    }

    if (error instanceof Groq.AuthenticationError) {
      return res.status(500).json({
        error: "API key Groq salah atau belum diisi di server/.env.",
      });
    }

    if (error instanceof Groq.APIConnectionError) {
      return res.status(502).json({
        error: "Server tidak bisa menghubungi Groq. Cek koneksi internet.",
      });
    }

    if (error instanceof Groq.APIError) {
      return res.status(502).json({
        error: `Groq menolak permintaan: ${error.message}`,
      });
    }

    return res.status(500).json({
      error: "Server AI error. Cek terminal server.",
    });
  }
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Server AI jalan di http://${HOST}:${PORT}`);
});

server.on("error", (error) => {
  console.error(`Server gagal jalan: ${error.message}`);
  process.exit(1);
});
