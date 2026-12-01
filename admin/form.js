
import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// KONFIGURASI SUPABASE
const SUPABASE_URL = "https://rmgemygszvzfzrgalmzz.supabase.co";
const SUPABASE_KEY = "sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ELEMEN FORM
const form = document.getElementById("karya-form");
const message = document.getElementById("message");
const tombolDraf = document.getElementById("simpan-draf");
const tombolTerbit = document.getElementById("terbitkan");

const params = new URLSearchParams(window.location.search);
const editId = params.get("id");

let karyaLama = null;
let sedangMenyimpan = false;

// PEMERIKSAAN ADMIN
async function periksaAdmin() {
  const { data: { user }, error } = await supabase.auth.getUser();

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
    message.textContent = "Akun tidak memiliki akses admin.";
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
      throw new Error("Gagal memeriksa slug: " + error.message);
    }

    if (!data) {
      return slug;
    }

    slug = `${slugDasar}-${nomor}`;
    nomor++;
  }
}

// MEMUAT KARYA UNTUK DIEDIT
async function muatKaryaLama() {
  if (!editId) return;

  const { data, error } = await supabase
    .from("karya")
    .select("*")
    .eq("id", editId)
    .single();

  if (error) {
    message.textContent = "Karya gagal dimuat: " + error.message;
    return;
  }

  karyaLama = data;

  document.getElementById("form-title").textContent = "Edit Karya";

  document.getElementById("judul").value = data.judul || "";
  document.getElementById("penulis").value = data.penulis || "";
  document.getElementById("kategori").value = data.kategori || "";
  document.getElementById("ringkasan").value = data.ringkasan || "";
  document.getElementById("isi").value = data.isi || "";
  document.getElementById("gambar").value = data.gambar_url || "";
}

// MENYIMPAN KARYA
async function simpan(status) {
  if (sedangMenyimpan) return;

  const judul = document.getElementById("judul").value.trim();
  const penulis = document.getElementById("penulis").value.trim();
  const kategori = document.getElementById("kategori").value;
  const ringkasan = document.getElementById("ringkasan").value.trim();
  const isi = document.getElementById("isi").value.trim();
  const gambar = document.getElementById("gambar").value.trim();

  if (!judul || !penulis || !kategori || !isi) {
    message.textContent =
      "Lengkapi judul, penulis, kategori, dan isi karya.";
    return;
  }

  sedangMenyimpan = true;
  tombolDraf.disabled = true;
  tombolTerbit.disabled = true;

  message.textContent = "Sedang menyimpan...";

  try {
    const slug = await cariSlugTersedia(judul);

    const dataKarya = {
      judul,
      slug,
      penulis,
      kategori,
      ringkasan,
      isi,
      gambar_url: gambar || null,
      status,
      updated_at: new Date().toISOString()
    };

    let result;

    if (editId) {
      result = await supabase
        .from("karya")
        .update(dataKarya)
        .eq("id", editId);
    } else {
      result = await supabase
        .from("karya")
        .insert(dataKarya);
    }

    if (result.error) {
      throw new Error(result.error.message);
    }

    message.textContent = status === "terbit"
      ? "Karya berhasil diterbitkan!"
      : "Draf berhasil disimpan!";

    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1200);

  } catch (error) {
    message.textContent = "Gagal menyimpan: " + error.message;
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

// MENCEGAH FORM MELAKUKAN RELOAD
form.addEventListener("submit", event => {
  event.preventDefault();
});

// MULAI
async function mulai() {
  const adminValid = await periksaAdmin();

  if (adminValid) {
    await muatKaryaLama();
  }
}

mulai();
