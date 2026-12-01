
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

// ELEMEN DASHBOARD
const list = document.getElementById("work-list");
const totalKarya = document.getElementById("total-karya");
const totalDraf = document.getElementById("total-draf");
const totalTerbit = document.getElementById("total-terbit");

// MENGAMANKAN TEKS
function aman(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// MEMERIKSA HAK AKSES ADMIN
async function periksaAdmin() {
  const { data: { user }, error } =
    await supabase.auth.getUser();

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
    list.textContent = "Akun tidak memiliki akses admin.";
    return;
  }

  await muatKarya();
}

// MEMUAT SEMUA KARYA
async function muatKarya() {
  list.textContent = "Memuat karya...";

  const { data, error } = await supabase
    .from("karya")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent =
      "Gagal memuat karya: " + error.message;
    return;
  }

  const karya = data || [];

  totalKarya.textContent = karya.length;

  totalDraf.textContent = karya.filter(
    item => item.status === "draf"
  ).length;

  totalTerbit.textContent = karya.filter(
    item => item.status === "terbit"
  ).length;

  if (karya.length === 0) {
    list.innerHTML = `
      <div class="empty">
        Belum ada karya. Mulai dengan menambahkan karya pertama.
      </div>
    `;
    return;
  }

  list.innerHTML = karya.map(item => `
    <article class="work">
      <div>
        <h3>${aman(item.judul)}</h3>
        <small>
          ${aman(item.penulis)} · ${aman(item.kategori)}
        </small>
        <p>
          <span class="status">
            ${aman(item.status).toUpperCase()}
          </span>
        </p>
      </div>

      <div class="work-actions">
        <button
          type="button"
          data-edit="${aman(item.id)}"
        >
          EDIT
        </button>

        <button
          type="button"
          data-delete="${aman(item.id)}"
        >
          HAPUS
        </button>
      </div>
    </article>
  `).join("");

  // TOMBOL EDIT
  list.querySelectorAll("[data-edit]").forEach(button => {
    button.addEventListener("click", () => {
      window.location.href =
        `form.html?id=${encodeURIComponent(button.dataset.edit)}`;
    });
  });

  // TOMBOL HAPUS
  list.querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", async () => {
      await hapusKarya(button.dataset.delete, button);
    });
  });
}

// MENGHAPUS KARYA
async function hapusKarya(id, button) {
  const setuju = window.confirm(
    "Apakah kamu yakin ingin menghapus karya ini? Tindakan ini tidak dapat dibatalkan."
  );

  if (!setuju) return;

  button.disabled = true;
  button.textContent = "MENGHAPUS...";

  const { error } = await supabase
    .from("karya")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Gagal menghapus karya: " + error.message);
    button.disabled = false;
    button.textContent = "HAPUS";
    return;
  }

  alert("Karya berhasil dihapus.");

  await muatKarya();
}

// TOMBOL TAMBAH KARYA
document
  .getElementById("tambah-karya")
  .addEventListener("click", () => {
    window.location.href = "form.html";
  });

// TOMBOL KELUAR
document
  .getElementById("logout")
  .addEventListener("click", async () => {
    await supabase.auth.signOut();
    window.location.href = "index.html";
  });

// MULAI DASHBOARD
periksaAdmin();
