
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

// ELEMEN FORM
const form = document.getElementById("karya-form");
const message = document.getElementById("message");
const tombolDraf = document.getElementById("simpan-draf");
const tombolTerbit = document.getElementById("terbitkan");

const params = new URLSearchParams(window.location.search);
const editId = params.get("id");

let sedangMenyimpan = false;
let adminValid = false;

// MEMERIKSA AKSES ADMIN
async function periksaAdmin() {
  const { data: { user }, error } =
    await supabase.auth.getUser();

  if (error || !user) {
    window.location.href = "index.html";
    return false;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    message.textContent =
      "Akun tidak memiliki akses redaksi.";
    form.hidden = true;
    return false;
  }

  return true;
}

// MEMBUAT SLUG DARI JUDUL
function buatSlug(judul) {
  return judul
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "karya";
}

// MEMASTIKAN SLUG TIDAK GANDA
async function cariSlugTersedia(judul) {
  const slugDasar = buatSlug(judul);
  let slug = slugDasar;
  let nomor = 2;

  while (true) {
    let query = supabase
      .from("karya")
      .select("id")
      .eq("slug", slug);

    if (editId) {
      query = query.neq("id", editId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      throw new Error(
        "Gagal memeriksa slug: " + error.message
      );
    }

    if (!data) return slug;

    slug = `${slugDasar}-${nomor}`;
    nomor++;
  }
}

// MEMUAT KARYA LAMA UNTUK DIEDIT
async function muatKaryaLama() {
  if (!editId) return;

  const { data, error } = await supabase
    .from("karya")
    .select("*")
    .eq("id", editId)
    .single();

  if (error) {
    message.textContent =
      "Karya gagal dimuat: " + error.message;
    form.hidden = true;
    return;
  }

  document.getElementById("form-title").textContent =
    "Edit Karya.";

  document.getElementById("judul").value =
    data.judul || "";

  document.getElementById("penulis").value =
    data.penulis || "";

  document.getElementById("kategori").value =
    data.kategori || "";

  document.getElementById("ringkasan").value =
    data.ringkasan || "";

  document.getElementById("isi").value =
    data.isi || "";

  document.getElementById("gambar").value =
    data.gambar_url || "";
}

// MENGAMBIL DATA FORM
function ambilDataForm() {
  return {
    judul: document.getElementById("judul").value.trim(),
    penulis: document.getElementById("penulis").value.trim(),
    kategori: document.getElementById("kategori").value,
    ringkasan: document.getElementById("ringkasan").value.trim(),
    isi: document.getElementById("isi").value.trim(),
    gambar: document.getElementById("gambar").value.trim()
  };
}

// MENYIMPAN KARYA
async function simpan(status) {
  if (sedangMenyimpan || !adminValid) return;

  const data = ambilDataForm();

  if (
    !data.judul ||
    !data.penulis ||
    !data.kategori ||
    !data.isi
  ) {
    message.textContent =
      "Lengkapi judul, penulis, kategori, dan isi karya.";
    return;
  }

  if (!["esai", "puisi", "seni", "cerita"].includes(data.kategori)) {
    message.textContent = "Kategori karya tidak valid.";
    return;
  }

  sedangMenyimpan = true;
  tombolDraf.disabled = true;
  tombolTerbit.disabled = true;

  message.textContent = "Sedang menyimpan karya...";

  try {
    const slug = await cariSlugTersedia(data.judul);

    const dataKarya = {
      judul: data.judul,
      slug,
      penulis: data.penulis,
      kategori: data.kategori,
      ringkasan: data.ringkasan,
      isi: data.isi,
      gambar_url: data.gambar || null,
      status,
      updated_at: new Date().toISOString()
    };

    let hasil;

    if (editId) {
      hasil = await supabase
        .from("karya")
        .update(dataKarya)
        .eq("id", editId);
    } else {
      hasil = await supabase
        .from("karya")
        .insert(dataKarya);
    }

    if (hasil.error) {
      throw new Error(hasil.error.message);
    }

    message.textContent = status === "terbit"
      ? "Karya berhasil diterbitkan!"
      : "Draf berhasil disimpan!";

    window.setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1200);

  } catch (error) {
    message.textContent =
      "Gagal menyimpan: " + error.message;

    sedangMenyimpan = false;
    tombolDraf.disabled = false;
    tombolTerbit.disabled = false;
  }
}

// TOMBOL SIMPAN DRAF
tombolDraf.addEventListener("click", () => {
  simpan("draf");
});

// TOMBOL TERBITKAN
tombolTerbit.addEventListener("click", () => {
  simpan("terbit");
});

// MENCEGAH RELOAD FORM
form.addEventListener("submit", event => {
  event.preventDefault();
});

// MEMULAI FORM
async function mulai() {
  adminValid = await periksaAdmin();

  if (adminValid) {
    await muatKaryaLama();
  }
}

mulai();
