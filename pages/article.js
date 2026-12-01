
import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// KONFIGURASI SUPABASE
const SUPABASE_URL =
  "https://rmgemygszvzfzrgalmzz.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ELEMEN HALAMAN
const container = document.getElementById("article-container");
const errorBox = document.getElementById("article-error");

const categoryElement = document.getElementById("article-category");
const titleElement = document.getElementById("article-title");
const metaElement = document.getElementById("article-meta");
const coverElement = document.getElementById("article-cover");
const contentElement = document.getElementById("article-content");

// MENCEGAH HTML BERBAHAYA
function aman(teks) {
  return String(teks ?? "").replace(/[&<>"']/g, karakter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[karakter]);
}

// FORMAT TANGGAL
function formatTanggal(tanggal) {
  if (!tanggal) return "";

  return new Date(tanggal).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

// MENAMPILKAN ISI KARYA
function tampilkanIsi(teks) {
  contentElement.replaceChildren();

  const paragraf = String(teks ?? "")
    .split(/\n\s*\n/)
    .map(bagian => bagian.trim())
    .filter(Boolean);

  paragraf.forEach(bagian => {
    const p = document.createElement("p");
    p.textContent = bagian;
    contentElement.appendChild(p);
  });

  if (paragraf.length === 0) {
    contentElement.textContent = "Isi karya belum tersedia.";
  }
}

// MENAMPILKAN PESAN KESALAHAN
function tampilkanError(pesan) {
  container.hidden = true;
  errorBox.hidden = false;
  errorBox.textContent = pesan;
}

// MEMUAT KARYA DARI SUPABASE
async function muatArtikel() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");

  if (!slug) {
    tampilkanError("Alamat karya tidak lengkap. Silakan kembali ke arsip.");
    return;
  }

  const { data, error } = await supabase
    .from("karya")
    .select("judul, penulis, kategori, ringkasan, isi, gambar_url, created_at")
    .eq("slug", slug)
    .eq("status", "terbit")
    .maybeSingle();

  if (error) {
    console.error("Gagal mengambil karya:", error);
    tampilkanError("Karya belum dapat dimuat. Silakan coba beberapa saat lagi.");
    return;
  }

  if (!data) {
    tampilkanError("Karya tidak ditemukan atau belum diterbitkan.");
    return;
  }

  // JUDUL DAN KATEGORI
  categoryElement.textContent = data.kategori || "Karya";
  titleElement.textContent = data.judul || "Tanpa Judul";

  // INFORMASI PENULIS
  const tanggal = formatTanggal(data.created_at);

  metaElement.textContent = [
    data.penulis || "Redaksi PANTIK",
    tanggal
  ].filter(Boolean).join(" · ");

  // GAMBAR SAMPUL
  const gambar = String(data.gambar_url || "").trim();

  if (gambar) {
    try {
      const url = new URL(gambar);

      if (url.protocol === "https:" || url.protocol === "http:") {
        coverElement.src = url.href;
        coverElement.alt = data.judul || "Sampul karya";
        coverElement.hidden = false;

        coverElement.addEventListener("error", () => {
          coverElement.hidden = true;
        }, { once: true });
      }
    } catch {
      coverElement.hidden = true;
    }
  }

  // ISI ARTIKEL
  tampilkanIsi(data.isi);

  // PERBARUI JUDUL TAB
  document.title = `${data.judul} — PANTIK`;

  // TAMPILKAN ARTIKEL
  container.hidden = false;
}

// JALANKAN
muatArtikel();
