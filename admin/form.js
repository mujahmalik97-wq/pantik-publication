
import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = https://rmgemygszvzfzrgalmzz.supabase.co
const SUPABASE_KEY = sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp

const supabase = createClient(https://rmgemygszvzfzrgalmzz.supabase.co, sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp);

const form = document.getElementById("karya-form");
const message = document.getElementById("message");

const params = new URLSearchParams(window.location.search);
const editId = params.get("id");

let karyaLama = null;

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
    await supabase.auth.signOut();
    window.location.href = "index.html";
    return false;
  }

  return true;
}

function buatSlug(judul) {
  return judul
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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

  document.getElementById("form-title").textContent = "Edit Karya.";

  document.getElementById("judul").value = data.judul;
  document.getElementById("penulis").value = data.penulis;
  document.getElementById("kategori").value = data.kategori;
  document.getElementById("ringkasan").value = data.ringkasan || "";
  document.getElementById("isi").value = data.isi;
  document.getElementById("gambar").value = data.gambar_url || "";
}

async function simpan(status) {
  const judul = document.getElementById("judul").value.trim();
  const penulis = document.getElementById("penulis").value.trim();
  const kategori = document.getElementById("kategori").value;
  const ringkasan = document.getElementById("ringkasan").value.trim();
  const isi = document.getElementById("isi").value.trim();
  const gambar = document.getElementById("gambar").value.trim();

  if (!judul || !penulis || !kategori || !isi) {
    message.textContent = "Lengkapi judul, penulis, kategori, dan isi karya.";
    return;
  }

  message.textContent = "Sedang menyimpan...";

  const dataKarya = {
    judul,
    slug: buatSlug(judul),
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
    message.textContent = "Gagal menyimpan: " + result.error.message;
    return;
  }

  message.textContent = status === "terbit"
    ? "Karya berhasil diterbitkan!"
    : "Draf berhasil disimpan!";

  setTimeout(() => {
    window.location.href = "dashboard.html";
  }, 1200);
}

document.getElementById("simpan-draf").addEventListener("click", () => {
  simpan("draf");
});

document.getElementById("terbitkan").addEventListener("click", () => {
  simpan("terbit");
});

form.addEventListener("submit", event => event.preventDefault());

if (await periksaAdmin()) {
  await muatKaryaLama();
}
