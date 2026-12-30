function setNotice(text, isError = false) {
  const box = document.getElementById("profileMessage");
  if (!box) return;
  box.textContent = text;
  box.dataset.state = isError ? "error" : "info";
}

function setPreviewImage(src, fallbackText) {
  const image = document.getElementById("userProfilePreview");
  const badge = document.getElementById("userProfileBadge");
  if (image) {
    image.src = src || `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><rect width='100%' height='100%' rx='32' fill='#d9a441'/><text x='50%' y='54%' text-anchor='middle' font-family='Arial,sans-serif' font-size='74' font-weight='700' fill='#261910'>${fallbackText}</text></svg>`)}`;
  }
  if (badge) {
    badge.textContent = fallbackText;
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function populateFields(account) {
  const form = document.getElementById("userSettingsForm");
  if (!form) return;
  const elements = form.elements;

  elements.displayName.value = account.displayName || "";
  elements.username.value = account.username || "";
  elements.phone.value = account.phone || "";
  elements.email.value = account.email || "";
  elements.bio.value = account.bio || "";
  elements.profilePhotoUrl.value = account.profilePhotoUrl || "";

  const initials = (account.displayName || account.username || "US").slice(0, 2).toUpperCase();
  setPreviewImage(account.profilePhotoUrl || "", initials);

  const profileName = document.getElementById("profileName");
  if (profileName) {
    profileName.textContent = account.displayName || account.username || "Profil Saya";
  }

  const profileBio = document.getElementById("profileBio");
  if (profileBio) {
    profileBio.textContent = account.bio || "Belum ada bio singkat.";
  }

  const accountSummary = document.getElementById("accountSummary");
  if (accountSummary) {
    accountSummary.textContent = `Pembeli • ${account.username || "-"}`;
  }
}

async function loadUserAccount() {
  if (!window.authService || !window.authService.isReady()) {
    throw new Error("Firebase belum aktif.");
  }

  const session = await window.authService.getSessionAccount();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }

  // Redirect admin to admin dashboard
  if (session.role === "admin") {
    window.location.href = "admin-dashboard.html";
    return null;
  }

  const account = await window.authService.loadAccount(session.id);
  if (!account) {
    window.location.href = "login.html";
    return null;
  }

  return account;
}

async function fetchOrderHistory(userId) {
  const listContainer = document.getElementById("orderHistoryList");
  if (!listContainer) return;

  if (!window.firebaseService || !window.firebaseService.isReady()) {
    listContainer.innerHTML = '<div class="empty-state">Firebase tidak aktif.</div>';
    return;
  }

  const db = window.firebaseService.db || firebase.firestore();

  try {
    const snapshot = await db.collection("orders")
      .where("userId", "==", userId)
      .get();

    if (snapshot.empty) {
      listContainer.innerHTML = '<div class="empty-state">Anda belum memiliki riwayat transaksi.</div>';
      return;
    }

    // Get order list and sort by date manually since we didn't setup composite index
    const orders = [];
    snapshot.forEach(doc => {
      orders.push({ id: doc.id, ...doc.data() });
    });

    orders.sort((a, b) => {
      const timeA = a.createdAt && typeof a.createdAt.toMillis === "function" ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
      const timeB = b.createdAt && typeof b.createdAt.toMillis === "function" ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    listContainer.innerHTML = orders.map(order => {
      const orderDate = order.createdAt && typeof order.createdAt.toDate === "function" 
        ? order.createdAt.toDate().toLocaleString("id-ID")
        : new Date(order.createdAt || Date.now()).toLocaleString("id-ID");

      const itemsListHtml = (order.items || []).map(item => {
        return `<li>${item.name} (${formatCurrency(item.price)} x ${item.quantity})</li>`;
      }).join("");

      // Status pill coloring logic
      let statusColor = "";
      const statusText = order.status || "Pending";
      switch (statusText.toLowerCase()) {
        case "pending":
          statusColor = "background-color: rgba(217, 164, 65, 0.12); color: var(--accent); border-color: rgba(217, 164, 65, 0.3);";
          break;
        case "diproses":
          statusColor = "background-color: rgba(110, 150, 240, 0.12); color: #6e96f0; border-color: rgba(110, 150, 240, 0.3);";
          break;
        case "dikirim":
          statusColor = "background-color: rgba(135, 110, 240, 0.12); color: #876ef0; border-color: rgba(135, 110, 240, 0.3);";
          break;
        case "selesai":
          statusColor = "background-color: rgba(111, 194, 166, 0.12); color: var(--accent-3); border-color: rgba(111, 194, 166, 0.3);";
          break;
        case "dibatalkan":
          statusColor = "background-color: rgba(210, 111, 78, 0.12); color: var(--accent-2); border-color: rgba(210, 111, 78, 0.3);";
          break;
        default:
          statusColor = "background-color: rgba(255, 255, 255, 0.06); color: var(--text); border-color: var(--line);";
      }

      return `
        <article class="cart-item" style="padding: 1.25rem;">
          <div style="display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1rem;">
            <div>
              <strong style="font-size: 1.1rem; color: var(--accent);">${order.orderId || order.id}</strong>
              <span style="font-size: 0.85rem; color: var(--muted);">${orderDate}</span>
            </div>
            <span class="status-pill" style="${statusColor} font-weight: 700;">${statusText}</span>
          </div>

          <div style="margin-bottom: 1rem; border-top: 1px dashed var(--line); border-bottom: 1px dashed var(--line); padding: 0.75rem 0;">
            <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.95rem;">
              ${itemsListHtml}
            </ul>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; font-size: 0.95rem;">
            <div>
              <span style="color: var(--muted);">Metode Pembayaran:</span>
              <strong style="margin-left: 0.25rem; text-transform: uppercase;">${order.payment || "Transfer"}</strong>
            </div>
            <div>
              <span style="color: var(--muted);">Total:</span>
              <strong style="margin-left: 0.25rem; font-size: 1.15rem; color: var(--text);">${formatCurrency(order.total)}</strong>
            </div>
          </div>
        </article>
      `;
    }).join("");

  } catch (error) {
    console.error("Error loading orders:", error);
    listContainer.innerHTML = `<div class="empty-state auth-message" data-state="error">Gagal memuat riwayat transaksi: ${error.message}</div>`;
  }
}

async function saveUserProfile(event) {
  event.preventDefault();

  if (!window.authService || !window.authService.isReady()) {
    setNotice("Firebase belum aktif. Isi firebase-config.js terlebih dahulu.", true);
    return;
  }

  const form = event.currentTarget;
  const elements = form.elements;
  const file = elements.profilePhotoFile.files[0];
  const currentAccount = await window.authService.getSessionAccount();

  if (!currentAccount) {
    setNotice("Sesi login tidak valid. Silakan login ulang.", true);
    window.location.href = "login.html";
    return;
  }

  const passwordChangeRequested =
    Boolean(elements.currentPassword.value) ||
    Boolean(elements.newPassword.value) ||
    Boolean(elements.confirmNewPassword.value);

  if (passwordChangeRequested) {
    if (!elements.currentPassword.value || !elements.newPassword.value || !elements.confirmNewPassword.value) {
      setNotice("Isi semua kolom password jika Anda ingin mengganti password.", true);
      return;
    }

    if (elements.newPassword.value !== elements.confirmNewPassword.value) {
      setNotice("Password baru dan konfirmasi password tidak cocok.", true);
      return;
    }

    if (elements.newPassword.value.length < 6) {
      setNotice("Password baru minimal 6 karakter.", true);
      return;
    }
  }

  try {
    const updatedAccount = await window.authService.updateAccount(currentAccount.id, {
      displayName: elements.displayName.value,
      username: elements.username.value,
      phone: elements.phone.value,
      email: elements.email.value,
      bio: elements.bio.value,
      profilePhotoUrl: elements.profilePhotoUrl.value,
    }, file);

    if (passwordChangeRequested) {
      await window.authService.changePassword(currentAccount.id, elements.currentPassword.value, elements.newPassword.value);
    }

    // Update session locally to match new username/display name
    window.authService.saveSession(updatedAccount);

    setNotice("Profil berhasil disimpan.");
    populateFields(updatedAccount);

    // Reset password fields
    form.elements.currentPassword.value = "";
    form.elements.newPassword.value = "";
    form.elements.confirmNewPassword.value = "";

    // Sync navbar with new credentials
    if (typeof window.syncNavbar === "function") {
      window.syncNavbar();
    } else {
      // Reload page to sync navbar
      setTimeout(() => location.reload(), 800);
    }
  } catch (error) {
    setNotice(error.message || "Gagal menyimpan profil.", true);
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
      setPreviewImage(previewUrl, "US");
    });
  }

  if (urlInput) {
    urlInput.addEventListener("input", () => {
      const fallback = document.getElementById("userProfileBadge")?.textContent || "US";
      setPreviewImage(urlInput.value.trim(), fallback);
    });
  }
}

function bindLogout() {
  const logoutButton = document.getElementById("userLogout");
  if (!logoutButton) return;

  logoutButton.addEventListener("click", () => {
    if (window.authService) {
      window.authService.signOut();
    }
    window.location.href = "login.html";
  });
}

window.addEventListener("DOMContentLoaded", async () => {
  bindProfilePreview();
  bindLogout();

  const form = document.getElementById("userSettingsForm");
  if (form) {
    form.addEventListener("submit", saveUserProfile);
  }

  try {
    const account = await loadUserAccount();
    if (!account) return;

    populateFields(account);
    setNotice("Profil dimuat dari database. Silakan edit jika diperlukan.");
    
    // Fetch transaction history
    await fetchOrderHistory(account.id);
  } catch (error) {
    setNotice(error.message || "Gagal memuat profil.", true);
  }
});
