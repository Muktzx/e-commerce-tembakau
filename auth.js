function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function applyThemeToggle() {
  const themeToggle = document.getElementById("themeToggle");
  const theme = loadState("theme", "dark");
  document.body.classList.toggle("light", theme === "light");

  if (themeToggle) {
    themeToggle.textContent = theme === "light" ? "Mode Gelap" : "Mode Hangat";
    themeToggle.addEventListener("click", () => {
      const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
      document.body.classList.toggle("light", nextTheme === "light");
      saveState("theme", nextTheme);
      themeToggle.textContent = nextTheme === "light" ? "Mode Gelap" : "Mode Hangat";
    });
  }
}

function getAuthMode() {
  return document.body.dataset.authMode || "login";
}

function getMessageBox() {
  return document.getElementById("authMessage");
}

function setMessage(text, isError = false) {
  const box = getMessageBox();
  if (!box) return;
  box.textContent = text;
  box.dataset.state = isError ? "error" : "info";
}

function setStatusLabel(text) {
  const label = document.getElementById("authStatusLabel");
  if (label) {
    label.textContent = text;
  }
}

function getRedirectTarget(mode, role) {
  if (mode === "admin-login") {
    return role === "admin" ? "admin-dashboard.html" : "admin-login.html";
  }
  return role === "user" ? "index.html" : "login.html";
}

function disableForm(form) {
  if (!form) return;
  form.querySelectorAll("input, button, select, textarea").forEach((element) => {
    element.disabled = true;
  });
}

async function prefillFromSession(mode) {
  if (!window.authService || !window.authService.isReady()) return;
  const account = await window.authService.getSessionAccount();
  if (!account) return;

  if (mode === "admin-login" && account.role === "admin") {
    window.location.href = "admin-dashboard.html";
    return;
  }

  if (mode === "login" && account.role === "user") {
    window.location.href = "index.html";
    return;
  }

  if (mode === "register" && account.role === "user") {
    window.location.href = "index.html";
  }
}

function bindPasswordToggle(buttonId, inputId) {
  const button = document.getElementById(buttonId);
  const input = document.getElementById(inputId);
  if (!button || !input) return;

  button.addEventListener("click", () => {
    const nextType = input.type === "password" ? "text" : "password";
    input.type = nextType;
    button.textContent = nextType === "password" ? "Tampilkan" : "Sembunyikan";
  });
}

async function handleLoginSubmit(event) {
  event.preventDefault();

  if (!window.authService || !window.authService.isReady()) {
    setMessage("Firebase belum aktif. Isi konfigurasi di firebase-config.js terlebih dahulu.", true);
    return;
  }

  const mode = getAuthMode();
  const form = event.currentTarget;
  const elements = form.elements;
  const role = mode === "admin-login" ? "admin" : "user";

  try {
    const account = await window.authService.signIn({
      username: elements.username.value,
      password: elements.password.value,
      role,
    });

    setMessage(`Login berhasil sebagai ${account.displayName || account.username}.`);
    setStatusLabel(account.role === "admin" ? "Admin aktif" : "User aktif");

    window.setTimeout(() => {
      window.location.href = getRedirectTarget(mode, role);
    }, 700);
  } catch (error) {
    setMessage(error.message || "Login gagal.", true);
  }
}

async function handleRegisterSubmit(event) {
  event.preventDefault();

  if (!window.authService || !window.authService.isReady()) {
    setMessage("Firebase belum aktif. Isi konfigurasi di firebase-config.js terlebih dahulu.", true);
    return;
  }

  const form = event.currentTarget;
  const elements = form.elements;
  const password = elements.password.value;
  const confirmPassword = elements.confirmPassword.value;

  if (password !== confirmPassword) {
    setMessage("Password dan konfirmasi password belum sama.", true);
    return;
  }

  const ageVerification = elements.ageVerification ? elements.ageVerification.value : "";
  if (!ageVerification) {
    setMessage("Pilihan umur 21 tahun ke atas wajib diisi.", true);
    return;
  }
  if (ageVerification === "no") {
    setMessage("Pendaftaran gagal: User masih di bawah umur.", true);
    return;
  }

  try {
    const account = await window.authService.registerUser({
      displayName: elements.displayName.value,
      username: elements.username.value,
      password,
      phone: elements.phone ? elements.phone.value : "",
      email: elements.email ? elements.email.value : "",
      isOver21: ageVerification === "yes",
    });

    setMessage(`Akun ${account.displayName} berhasil dibuat. Mengalihkan ke beranda...`);
    setStatusLabel("Registrasi sukses");
    form.reset();

    window.setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  } catch (error) {
    setMessage(error.message || "Registrasi gagal.", true);
  }
}

function wireAuthForm() {
  const form = document.getElementById("authForm");
  if (!form) return;

  const mode = getAuthMode();
  form.addEventListener("submit", mode === "register" ? handleRegisterSubmit : handleLoginSubmit);
}

window.addEventListener("DOMContentLoaded", async () => {
  applyThemeToggle();
  wireAuthForm();
  bindPasswordToggle("passwordToggle", "password");
  bindPasswordToggle("confirmPasswordToggle", "confirmPassword");

  const mode = getAuthMode();
  const title = document.getElementById("authTitle");
  const subtitle = document.getElementById("authSubtitle");
  const statusLabel = document.getElementById("authStatusLabel");
  const form = document.getElementById("authForm");

  if (mode === "register") {
    if (title) title.textContent = "Buat akun pembeli";
    if (subtitle) subtitle.textContent = "Daftarkan nama pengguna dan password untuk login di lain waktu.";
    if (statusLabel) statusLabel.textContent = "Registrasi akun";
  } else if (mode === "admin-login") {
    if (title) title.textContent = "Masuk ke panel admin";
    if (subtitle) subtitle.textContent = "Gunakan akun admin yang sudah disimpan di Firestore.";
    if (statusLabel) statusLabel.textContent = "Login admin";
  } else {
    if (title) title.textContent = "Login pelanggan";
    if (subtitle) subtitle.textContent = "Masuk dengan nama pengguna yang sudah terdaftar.";
    if (statusLabel) statusLabel.textContent = "Login user";
  }

  if (!window.authService || !window.authService.isReady()) {
    setMessage("Firebase belum aktif. Isi firebase-config.js terlebih dahulu.", true);
    disableForm(form);
    return;
  }

  await prefillFromSession(mode);
});