
import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// KONFIGURASI SUPABASE
const SUPABASE_URL = "https://rmgemygszvzfzrgalmzz.supabase.co";

const SUPABASE_KEY = "sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp";

// HUBUNGKAN SUPABASE
const supabase = createClient(
  SUPABASE_URL, "https://rmgemygszvzfzrgalmzz.supabase.co";
  SUPABASE_KEY "sb_publishable_Vb3ovB84prOZXHPRlV3ecg_yu7zgPOp";
);

// FORM LOGIN
const loginForm = document.getElementById("login-form");
const message = document.getElementById("login-message");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  message.textContent = "Sedang masuk...";

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    message.textContent = "Gagal masuk: " + error.message;
    return;
  }

  // PERIKSA HAK AKSES ADMIN
  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await supabase.auth.signOut();
    message.textContent = "Akun tidak memiliki akses redaksi.";
    return;
  }

  message.textContent = "Login berhasil!";

  window.location.href = "dashboard.html";
});
