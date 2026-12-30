(function () {
  const sessionKey = "swHarumAuthSession";
  const cartKey = "cart";
  const themeKey = "theme";

  function getSession() {
    try {
      const raw = localStorage.getItem(sessionKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getCartCount() {
    try {
      const raw = localStorage.getItem(cartKey);
      const items = raw ? JSON.parse(raw) : [];
      if (Array.isArray(items)) {
        return items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
      }
      return 0;
    } catch {
      return 0;
    }
  }

  function getTheme() {
    return localStorage.getItem(themeKey) || "dark";
  }

  function saveTheme(theme) {
    localStorage.setItem(themeKey, theme);
  }

  function applyTheme(theme) {
    document.body.classList.toggle("light", theme === "light");
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.textContent = theme === "light" ? "Mode Gelap" : "Mode Hangat";
    }
  }

  function logout() {
    localStorage.removeItem(sessionKey);
    // Optional: Call authService signOut if available
    if (window.authService && typeof window.authService.signOut === "function") {
      window.authService.signOut();
    }
    window.location.href = "login.html";
  }

  function syncNavbar() {
    const nav = document.querySelector(".topbar nav.nav");
    const actions = document.querySelector(".topbar .header-actions");
    if (!nav || !actions) return;

    const session = getSession();
    const currentPath = window.location.pathname.split("/").pop() || "index.html";

    const isIndex = currentPath === "index.html" || currentPath === "";
    const homeLink = isIndex ? "#home" : "index.html#home";
    const productsLink = isIndex ? "#products" : "index.html#products";
    const cartLink = isIndex ? "#cart" : "index.html#cart";

    // 1. Render Nav Links
    let navHtml = "";
    if (session) {
      navHtml += `<a href="${homeLink}" class="${isIndex ? "active" : ""}">Beranda</a>`;
      navHtml += `<a href="https://www.instagram.com/berkah_sw_harum?igsh=MTJjZ3NtaHNoenYycg%3D%3D" target="_blank" rel="noopener noreferrer">Instagram</a>`;
      navHtml += `<a href="${productsLink}">Produk</a>`;

      if (session.role === "admin") {
        navHtml += `<a href="admin.html" class="${currentPath === "admin.html" ? "active" : ""}">Kelola Produk</a>`;
        navHtml += `<a href="admin-dashboard.html" class="${currentPath === "admin-dashboard.html" ? "active" : ""}">Dashboard Admin</a>`;
      } else {
        navHtml += `<a href="${cartLink}">Keranjang</a>`;
        navHtml += `<a href="profile.html" class="${currentPath === "profile.html" ? "active" : ""}">Profil Saya</a>`;
      }
    } else {
      navHtml += `<a href="${homeLink}" class="${isIndex ? "active" : ""}">Beranda</a>`;
      navHtml += `<a href="https://www.instagram.com/berkah_sw_harum?igsh=MTJjZ3NtaHNoenYycg%3D%3D" target="_blank" rel="noopener noreferrer">Instagram</a>`;
      navHtml += `<a href="${productsLink}">Produk</a>`;
      navHtml += `<a href="${cartLink}">Keranjang</a>`;
      navHtml += `<a href="login.html" class="${currentPath === "login.html" ? "active" : ""}">Login</a>`;
      navHtml += `<a href="register.html" class="${currentPath === "register.html" ? "active" : ""}">Daftar</a>`;
      navHtml += `<a href="admin-login.html" class="${currentPath === "admin-login.html" ? "active" : ""}">Admin</a>`;
    }
    nav.innerHTML = navHtml;

    // 2. Render Header Actions
    let actionsHtml = "";
    actionsHtml += `<button class="ghost-btn" id="themeToggle" type="button">Mode Hangat</button>`;

    if (session) {
      if (session.role === "user") {
        const count = getCartCount();
        actionsHtml += `<a class="ghost-btn" href="${cartLink}" id="navCartCount" style="margin-right: 0.5rem;">Keranjang (${count})</a>`;
      }
      const displayName = session.username || "Akun";
      const profileLink = session.role === "admin" ? "admin-dashboard.html" : "profile.html";
      actionsHtml += `<a class="secondary-btn" href="${profileLink}" style="margin-right: 0.5rem;">👤 ${displayName}</a>`;
      actionsHtml += `<button class="primary-btn" id="navLogoutBtn" type="button">Keluar</button>`;
    } else {
      actionsHtml += `<a class="primary-btn" href="login.html">Login</a>`;
    }
    actions.innerHTML = actionsHtml;

    // 3. Bind Event Listeners
    const themeToggle = document.getElementById("themeToggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        const currentTheme = getTheme();
        const nextTheme = currentTheme === "light" ? "dark" : "light";
        saveTheme(nextTheme);
        applyTheme(nextTheme);
      });
    }

    const logoutBtn = document.getElementById("navLogoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", logout);
    }

    // Apply active theme immediately
    applyTheme(getTheme());
  }

  // Run on load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncNavbar);
  } else {
    syncNavbar();
  }

  // Expose function for updating cart count
  window.updateNavbarCartCount = function () {
    const cartBadge = document.getElementById("navCartCount");
    if (cartBadge) {
      cartBadge.textContent = `Keranjang (${getCartCount()})`;
    }
  };
})();
