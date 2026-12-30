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

function setNotice(text, isError = false) {
  const box = document.getElementById("adminDashboardMessage");
  if (!box) return;
  box.textContent = text;
  box.dataset.state = isError ? "error" : "info";
}

function setPreviewImage(src, fallbackText) {
  const image = document.getElementById("adminProfilePreview");
  const badge = document.getElementById("adminProfileBadge");
  if (image) {
    image.src = src || `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><rect width='100%' height='100%' rx='32' fill='#d9a441'/><text x='50%' y='54%' text-anchor='middle' font-family='Arial,sans-serif' font-size='74' font-weight='700' fill='#261910'>${fallbackText}</text></svg>`)}`;
  }
  if (badge) {
    badge.textContent = fallbackText;
  }
}

function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  saveState("theme", theme);
  const toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.textContent = theme === "light" ? "Mode Gelap" : "Mode Hangat";
  }
}

function bindThemeToggle() {
  const toggle = document.getElementById("themeToggle");
  const savedTheme = loadState("theme", "dark");
  applyTheme(savedTheme);

  if (toggle) {
    toggle.addEventListener("click", () => {
      const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
      applyTheme(nextTheme);
    });
  }
}

function populateFields(account) {
  const form = document.getElementById("adminSettingsForm");
  if (!form) return;
  const elements = form.elements;

  elements.displayName.value = account.displayName || "";
  elements.username.value = account.username || "";
  elements.phone.value = account.phone || "";
  elements.email.value = account.email || "";
  elements.shopName.value = account.shopName || "";
  elements.bio.value = account.bio || "";
  elements.dashboardTheme.value = account.dashboardTheme || "dark";
  elements.profilePhotoUrl.value = account.profilePhotoUrl || "";

  const theme = elements.dashboardTheme.value || "dark";
  applyTheme(theme);
  setPreviewImage(account.profilePhotoUrl || "", (account.displayName || account.username || "AD").slice(0, 2).toUpperCase());

  const profileName = document.getElementById("profileName");
  if (profileName) {
    profileName.textContent = account.displayName || account.username || "Admin Panel";
  }

  const accountSummary = document.getElementById("accountSummary");
  if (accountSummary) {
    accountSummary.textContent = `${account.role === "admin" ? "Admin" : "User"} • ${account.username || "-"}`;
  }
}

async function loadAdminAccount() {
  if (!window.authService || !window.authService.isReady()) {
    throw new Error("Firebase belum aktif.");
  }

  const session = await window.authService.getSessionAccount();
  if (!session || session.role !== "admin") {
    window.location.href = "admin-login.html";
    return null;
  }

  const account = await window.authService.loadAccount(session.id);
  if (!account) {
    window.location.href = "admin-login.html";
    return null;
  }

  return account;
}

async function saveProfile(event) {
  event.preventDefault();

  if (!window.authService || !window.authService.isReady()) {
    setNotice("Firebase belum aktif. Isi firebase-config.js terlebih dahulu.", true);
    return;
  }

  const form = event.currentTarget;
  const elements = form.elements;
  const file = elements.profilePhotoFile.files[0];
  const currentAccount = await window.authService.getSessionAccount();

  if (!currentAccount || currentAccount.role !== "admin") {
    setNotice("Sesi admin tidak valid. Silakan login ulang.", true);
    window.location.href = "admin-login.html";
    return;
  }

  const passwordChangeRequested =
    Boolean(elements.currentPassword.value) ||
    Boolean(elements.newPassword.value) ||
    Boolean(elements.confirmNewPassword.value);

  if (passwordChangeRequested) {
    if (!elements.currentPassword.value || !elements.newPassword.value || !elements.confirmNewPassword.value) {
      setNotice("Isi semua field password jika ingin mengganti password.", true);
      return;
    }

    if (elements.newPassword.value !== elements.confirmNewPassword.value) {
      setNotice("Password baru dan konfirmasi belum sama.", true);
      return;
    }
  }

  try {
    const updatedAccount = await window.authService.updateAccount(currentAccount.id, {
      displayName: elements.displayName.value,
      username: elements.username.value,
      phone: elements.phone.value,
      email: elements.email.value,
      shopName: elements.shopName.value,
      bio: elements.bio.value,
      dashboardTheme: elements.dashboardTheme.value,
      profilePhotoUrl: elements.profilePhotoUrl.value,
    }, file);

    if (passwordChangeRequested) {
      await window.authService.changePassword(currentAccount.id, elements.currentPassword.value, elements.newPassword.value);
    }

    setNotice("Pengaturan admin berhasil disimpan.");
    populateFields(updatedAccount);
    form.elements.currentPassword.value = "";
    form.elements.newPassword.value = "";
    form.elements.confirmNewPassword.value = "";
    setPreviewImage(updatedAccount.profilePhotoUrl || elements.profilePhotoUrl.value, (updatedAccount.displayName || updatedAccount.username || "AD").slice(0, 2).toUpperCase());
  } catch (error) {
    setNotice(error.message || "Gagal menyimpan pengaturan admin.", true);
  }
}

function bindProfilePreview() {
  const fileInput = document.getElementById("profilePhotoFile");
  const urlInput = document.getElementById("profilePhotoUrl");
  const fileLabel = document.getElementById("profilePhotoHint");

  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      if (!file) return;
      if (fileLabel) fileLabel.textContent = file.name;
      const previewUrl = URL.createObjectURL(file);
      setPreviewImage(previewUrl, "AD");
    });
  }

  if (urlInput) {
    urlInput.addEventListener("input", () => {
      const fallback = document.getElementById("adminProfileBadge")?.textContent || "AD";
      setPreviewImage(urlInput.value.trim(), fallback);
    });
  }
}

function bindLogout() {
  const logoutButton = document.getElementById("adminLogout");
  if (!logoutButton) return;

  logoutButton.addEventListener("click", () => {
    if (window.authService) {
      window.authService.signOut();
    }
    window.location.href = "admin-login.html";
  });
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

async function updateOrderStatus(orderId, newStatus) {
  if (!window.firebaseService || !window.firebaseService.isReady()) return;
  const db = window.firebaseService.db || firebase.firestore();

  try {
    await db.collection("orders").doc(orderId).update({
      status: newStatus,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    setNotice(`Status pesanan ${orderId} berhasil diubah menjadi ${newStatus}.`);
    await fetchAdminOrders();
  } catch (error) {
    console.error("Error updating order status:", error);
    alert("Gagal memperbarui status: " + error.message);
  }
}

async function deleteOrder(orderId) {
  if (!confirm(`Hapus data pesanan ${orderId}? Tindakan ini tidak bisa dibatalkan.`)) return;
  if (!window.firebaseService || !window.firebaseService.isReady()) return;
  const db = window.firebaseService.db || firebase.firestore();

  try {
    await db.collection("orders").doc(orderId).delete();
    setNotice(`Pesanan ${orderId} berhasil dihapus.`);
    await fetchAdminOrders();
  } catch (error) {
    console.error("Error deleting order:", error);
    alert("Gagal menghapus pesanan: " + error.message);
  }
}

async function fetchAdminOrders() {
  const container = document.getElementById("adminOrdersList");
  if (!container) return;

  if (!window.firebaseService || !window.firebaseService.isReady()) {
    container.innerHTML = '<div class="empty-state">Firebase tidak aktif.</div>';
    return;
  }

  const db = window.firebaseService.db || firebase.firestore();

  try {
    const snapshot = await db.collection("orders").get();
    if (snapshot.empty) {
      container.innerHTML = '<div class="empty-state">Belum ada pesanan masuk dari pelanggan.</div>';
      return;
    }

    const orders = [];
    snapshot.forEach(doc => {
      orders.push({ id: doc.id, ...doc.data() });
    });

    // Sort by date descending
    orders.sort((a, b) => {
      const timeA = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
      const timeB = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    container.innerHTML = orders.map(order => {
      const orderDate = order.createdAt && typeof order.createdAt.toDate === "function" 
        ? order.createdAt.toDate().toLocaleString("id-ID")
        : new Date(order.createdAt || Date.now()).toLocaleString("id-ID");

      const itemsListHtml = (order.items || []).map(item => {
        return `<li>${item.name} (${formatCurrency(item.price)} x ${item.quantity})</li>`;
      }).join("");

      // Status options
      const statuses = ["Pending", "Diproses", "Dikirim", "Selesai", "Dibatalkan"];
      const statusOptionsHtml = statuses.map(s => {
        return `<option value="${s}" ${order.status === s ? "selected" : ""}>${s}</option>`;
      }).join("");

      // WhatsApp link format
      let formattedPhone = String(order.phone || "").replace(/\D+/g, "");
      if (formattedPhone.startsWith("0")) {
        formattedPhone = "62" + formattedPhone.slice(1);
      }
      const waLink = formattedPhone ? `https://wa.me/${formattedPhone}` : "#";

      return `
        <article class="cart-item" style="padding: 1.25rem;">
          <div style="display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem;">
            <div>
              <strong style="font-size: 1.15rem; color: var(--accent);">${order.orderId || order.id}</strong>
              <span style="font-size: 0.85rem; color: var(--muted);">${orderDate}</span>
            </div>
            <div>
              <span style="color: var(--muted); font-size: 0.85rem; margin-right: 0.5rem;">Ubah Status:</span>
              <select class="ghost-btn" style="padding: 0.4rem 0.8rem; border-radius: 8px; background: rgba(255,255,255,0.05); color: var(--text);" data-order-status-id="${order.id}">
                ${statusOptionsHtml}
              </select>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1rem; border-top: 1px dashed var(--line); border-bottom: 1px dashed var(--line); padding: 0.75rem 0;">
            <div>
              <span style="color: var(--muted); font-size: 0.85rem; display: block; margin-bottom: 0.25rem;">Pelanggan:</span>
              <strong>${order.name}</strong>
              <span style="font-size: 0.9rem; display: block; color: var(--muted);">${order.address}</span>
              ${order.phone ? `<a href="${waLink}" target="_blank" style="color: var(--accent-3); font-size: 0.9rem; display: inline-flex; align-items: center; gap: 0.25rem; margin-top: 0.25rem;">💬 Hubungi via WA (${order.phone})</a>` : ""}
            </div>
            <div>
              <span style="color: var(--muted); font-size: 0.85rem; display: block; margin-bottom: 0.25rem;">Belanjaan:</span>
              <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.9rem;">
                ${itemsListHtml}
              </ul>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; font-size: 0.95rem;">
            <div>
              <span style="color: var(--muted);">Metode Pembayaran:</span>
              <strong style="margin-left: 0.25rem; text-transform: uppercase;">${order.payment || "Transfer"}</strong>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
              <div>
                <span style="color: var(--muted);">Total:</span>
                <strong style="margin-left: 0.25rem; font-size: 1.15rem; color: var(--text);">${formatCurrency(order.total)}</strong>
              </div>
              <button class="ghost-btn" style="padding: 0.4rem 0.8rem; border-radius: 8px; border-color: rgba(210,111,78,0.3); color: var(--accent-2);" data-delete-order-id="${order.id}">Hapus</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    // Bind event listeners for selects and delete buttons
    container.querySelectorAll("[data-order-status-id]").forEach(select => {
      select.addEventListener("change", (e) => {
        updateOrderStatus(select.dataset.orderStatusId, e.target.value);
      });
    });

    container.querySelectorAll("[data-delete-order-id]").forEach(button => {
      button.addEventListener("click", () => {
        deleteOrder(button.dataset.deleteOrderId);
      });
    });

  } catch (error) {
    console.error("Error loading admin orders:", error);
    container.innerHTML = `<div class="empty-state auth-message" data-state="error">Gagal memuat pesanan: ${error.message}</div>`;
  }
}

function bindNavigation() {
  const productButton = document.getElementById("openProductAdmin");
  if (productButton) {
    productButton.addEventListener("click", () => {
      window.location.href = "admin.html";
    });
  }
}

window.addEventListener("DOMContentLoaded", async () => {
  bindThemeToggle();
  bindProfilePreview();
  bindLogout();
  bindNavigation();

  const form = document.getElementById("adminSettingsForm");
  if (form) {
    form.addEventListener("submit", saveProfile);
  }

  const refreshOrdersBtn = document.getElementById("refreshOrdersBtn");
  if (refreshOrdersBtn) {
    refreshOrdersBtn.addEventListener("click", fetchAdminOrders);
  }

  if (!window.authService || !window.authService.isReady()) {
    setNotice("Firebase belum aktif. Isi firebase-config.js terlebih dahulu.", true);
    return;
  }

  try {
    const account = await loadAdminAccount();
    if (!account) return;
    populateFields(account);
    setNotice("Akun admin aktif. Kamu bisa ubah profil, setting, dan password di sini.");
    
    // Load customer orders
    await fetchAdminOrders();
  } catch (error) {
    setNotice(error.message || "Gagal memuat akun admin.", true);
  }
});