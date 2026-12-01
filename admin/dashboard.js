
import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://rmgemygszvzfzrgalmzz.supabase.co";
const SUPABASE_KEY = "sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const list = document.getElementById("work-list");

async function periksaAdmin() {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    window.location.href = "index.html";
    return;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    console.error("Pemeriksaan admin:", adminError);
    list.textContent = "Akun tidak memiliki akses admin.";
    return;
  }

  await muatKarya();
}

async function muatKarya() {
  const { data, error } = await supabase
    .from("karya")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Gagal memuat karya: " + error.message;
    return;
  }

  const karya = data || [];

  document.getElementById("total-karya").textContent = karya.length;
  document.getElementById("total-draf").textContent =
    karya.filter(item => item.status === "draf").length;
  document.getElementById("total-terbit").textContent =
    karya.filter(item => item.status === "terbit").length;

  if (karya.length === 0) {
    list.innerHTML = '<div class="empty">Belum ada karya. Mulai dengan menambahkan karya pertama.</div>';
    return;
  }

  list.innerHTML = karya.map(item => `
    <article class="work">
      <div>
        <h3>${aman(item.judul)}</h3>
        <small>${aman(item.penulis)} · ${aman(item.kategori)}</small>
        <p><span class="status">${aman(item.status).toUpperCase()}</span></p>
      </div>
      <button data-edit="${item.id}">KELOLA</button>
    </article>
  `).join("");

  list.querySelectorAll("[data-edit]").forEach(button => {
    button.addEventListener("click", () => {
      window.location.href = `form.html?id=${button.dataset.edit}`;
    });
  });
}

function aman(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

document.getElementById("tambah-karya").addEventListener("click", () => {
  window.location.href = "form.html";
});

document.getElementById("logout").addEventListener("click", async () => {
  await supabase.auth.signOut();
  window.location.href = "index.html";
});

periksaAdmin();
