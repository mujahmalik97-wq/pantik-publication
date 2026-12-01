
import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// =================================
// KONFIGURASI SUPABASE
// =================================

const SUPABASE_URL =
  "https://rmgemygszvzfzrgalmzz.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// =================================
// ELEMEN HALAMAN
// =================================

const archiveItems =
  document.getElementById("archive-items");

const archiveCount =
  document.getElementById("archive-count");

const filterKategori =
  document.getElementById("filter-kategori");

let semuaKarya = [];

// =================================
// MENGAMANKAN TEKS
// =================================

function aman(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// =================================
// FORMAT KATEGORI
// =================================

function formatKategori(kategori) {
  if (!kategori) return "KARYA";

  return String(kategori).toUpperCase();
}

// =================================
// MEMUAT KARYA DARI SUPABASE
// =================================

async function muatArsip() {
  archiveItems.innerHTML = `
    <div class="archive-empty">
      Sedang memuat karya PANTIK...
    </div>
  `;

  const { data, error } = await supabase
    .from("karya")
    .select("id, judul, slug, penulis, kategori, ringkasan, created_at")
    .eq("status", "terbit")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal memuat arsip:", error);

    archiveItems.innerHTML = `
      <div class="archive-empty">
        Arsip belum dapat dimuat.
        Silakan coba kembali nanti.
      </div>
    `;

    archiveCount.textContent =
      "Gagal memuat arsip.";

    return;
  }

  semuaKarya = data || [];

  tampilkanArsip(semuaKarya);
}

// =================================
// MENAMPILKAN DAFTAR KARYA
// =================================

function tampilkanArsip(karya) {
  archiveCount.textContent =
    `${karya.length} KARYA DITERBITKAN`;

  if (karya.length === 0) {
    archiveItems.innerHTML = `
      <div class="archive-empty">
        Belum ada karya dalam kategori ini.
        Nantikan terbitan berikutnya dari PANTIK.
      </div>
    `;

    return;
  }

  archiveItems.innerHTML = karya.map((item, index) => {
    const nomor = String(index + 1).padStart(2, "0");

    const tanggal = item.created_at
      ? new Date(item.created_at).toLocaleDateString(
          "id-ID",
          {
            day: "numeric",
            month: "long",
            year: "numeric"
          }
        )
      : "";

    return `
      <article class="archive-item">

        <span>
          ${nomor} / ${aman(formatKategori(item.kategori))}
        </span>

        <div>
          <h2>${aman(item.judul)}</h2>

          <p>
            ${aman(item.penulis)}
            ${tanggal ? ` · ${aman(tanggal)}` : ""}
          </p>

          <p>
            ${aman(item.ringkasan || "Baca karya selengkapnya di PANTIK.")}
          </p>
        </div>

        <a href="article.html?slug=${encodeURIComponent(item.slug)}">
          BACA ↗
        </a>

      </article>
    `;
  }).join("");
}

// =================================
// FILTER KATEGORI
// =================================

filterKategori.addEventListener("change", () => {
  const kategoriDipilih =
    filterKategori.value.toLowerCase();

  if (kategoriDipilih === "semua") {
    tampilkanArsip(semuaKarya);
    return;
  }

  const hasilFilter = semuaKarya.filter(item =>
    String(item.kategori || "").toLowerCase() ===
    kategoriDipilih
  );

  tampilkanArsip(hasilFilter);
});

// =================================
// MULAI
// =================================

muatArsip();
