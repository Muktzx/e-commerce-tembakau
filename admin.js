function getAdminForm() {
  return document.getElementById("productForm");
}

function getAdminList() {
  return document.getElementById("adminList");
}

function getAdminMessage() {
  return document.getElementById("adminMessage");
}

function setMessage(text) {
  const message = getAdminMessage();
  if (message) {
    message.textContent = text;
  }
}

function parsePriceInput(value) {
  const digitsOnly = String(value ?? "").replace(/\D+/g, "");
  return digitsOnly ? Number(digitsOnly) : 0;
}

function getEditableImageValue(product) {
  const imageUrl = String(product.imageUrl ?? "").trim();
  if (imageUrl) return imageUrl;
  const image = String(product.image ?? "").trim();
  if (/^https?:\/\//i.test(image)) return image;
  return "";
}

function clearForm() {
  const form = getAdminForm();
  if (!form) return;
  form.reset();
  const productId = document.getElementById("productId");
  if (productId) productId.value = "";
  const deleteCurrentProduct = document.getElementById("deleteCurrentProduct");
  if (deleteCurrentProduct) deleteCurrentProduct.hidden = true;
}

function fillForm(product) {
  const form = getAdminForm();
  if (!form) return;
  const elements = form.elements;

  elements.name.value = product.name ?? "";
  elements.category.value = product.category ?? "";
  elements.price.value = String(product.price ?? "");
  elements.stock.value = product.stock ?? "";
  elements.description.value = product.description ?? "";
  elements.imageUrl.value = getEditableImageValue(product);
  const productId = document.getElementById("productId");
  if (productId) productId.value = String(product.id ?? "");
  const deleteCurrentProduct = document.getElementById("deleteCurrentProduct");
  if (deleteCurrentProduct) deleteCurrentProduct.hidden = false;
}

async function deleteProductById(productId) {
  if (!productId) return;
  if (!confirm("Hapus produk ini? Tindakan ini tidak bisa dibatalkan.")) return;

  await window.firebaseService.deleteProduct(productId);
  clearForm();
  await renderAdminList();
  setMessage("Produk berhasil dihapus.");
}

async function renderAdminList() {
  const list = getAdminList();
  if (!list) return;

  if (!window.firebaseService || !window.firebaseService.isReady()) {
    list.innerHTML = "";
    setMessage("Firebase belum aktif. Isi konfigurasi di firebase-config.js terlebih dahulu.");
    return;
  }

  try {
    const products = await window.firebaseService.listProducts();
    if (!products.length) {
      list.innerHTML = '<div class="empty-state">Belum ada produk di Firebase.</div>';
      setMessage("Firebase aktif. Tambahkan produk pertama dari form di kiri.");
      return;
    }

    setMessage(`Firebase aktif. Terdapat ${products.length} produk tersimpan.`);
    list.innerHTML = products
      .map(
        (product) => `
          <article class="admin-item">
            <div class="admin-item-top">
              <div>
                <strong>${product.name || "Tanpa nama"}</strong>
                <span>${product.category || "Kategori"} • ${formatCurrency(parsePriceInput(product.price))}</span>
              </div>
              <span class="status-pill">${product.stock || "Ready"}</span>
            </div>
            <p>${product.description || "Tidak ada deskripsi."}</p>
            <div class="admin-actions">
              <button class="secondary-btn" type="button" data-edit-id="${product.id}">Edit</button>
              <button class="ghost-btn" type="button" data-delete-id="${product.id}">Hapus</button>
            </div>
          </article>
        `,
      )
      .join("");

    list.querySelectorAll("[data-edit-id]").forEach((button) => {
      button.addEventListener("click", () => {
        const product = products.find((item) => item.id === button.dataset.editId);
        if (product) fillForm(product);
      });
    });

    list.querySelectorAll("[data-delete-id]").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          await deleteProductById(button.dataset.deleteId);
        } catch (error) {
          setMessage(`Gagal menghapus produk: ${error.message}`);
        }
      });
    });
  } catch (error) {
    list.innerHTML = "";
    setMessage(`Gagal memuat data Firebase: ${error.message}`);
  }
}

async function handleSubmit(event) {
  event.preventDefault();
  if (!window.firebaseService || !window.firebaseService.isReady()) {
    alert("Firebase belum aktif. Isi firebase-config.js terlebih dahulu.");
    return;
  }

  const form = event.currentTarget;
  const elements = form.elements;
  const imageFile = elements.imageFile.files[0];
  const normalizedPrice = parsePriceInput(elements.price.value);
  const product = {
    id: elements.id.value.trim(),
    name: elements.name.value.trim(),
    category: elements.category.value.trim(),
    price: normalizedPrice,
    stock: elements.stock.value.trim(),
    description: elements.description.value.trim(),
    image: elements.imageUrl.value.trim(),
  };

  if (normalizedPrice <= 0) {
    setMessage("Harga harus lebih dari 0. Contoh: 13000");
    elements.price.focus();
    return;
  }

  try {
    await window.firebaseService.saveProduct(product, imageFile);
    setMessage("Produk berhasil disimpan ke Firebase.");
    clearForm();
    await renderAdminList();
  } catch (error) {
    const hasUrlFallback = Boolean(product.image);
    const storageBlocked =
      String(error.message || "").toLowerCase().includes("storage") ||
      String(error.message || "").toLowerCase().includes("billing") ||
      String(error.code || "").toLowerCase().includes("storage") ||
      String(error.message || "").toLowerCase().includes("cloudinary") ||
      String(error.code || "").toLowerCase().includes("cloudinary");

    if (imageFile && storageBlocked && hasUrlFallback) {
      try {
        await window.firebaseService.saveProduct({ ...product }, null);
        setMessage("Upload file gagal. Produk tetap disimpan memakai URL gambar.");
        clearForm();
        await renderAdminList();
        return;
      } catch (fallbackError) {
        setMessage(`Gagal menyimpan produk: ${fallbackError.message}`);
        return;
      }
    }

    if (imageFile && storageBlocked && !hasUrlFallback) {
      setMessage("Storage Firebase butuh upgrade billing. Isi URL gambar pada kolom 'Atau URL gambar', lalu simpan lagi.");
      return;
    }

    setMessage(`Gagal menyimpan produk: ${error.message}`);
  }
}

function bindAdminActions() {
  const form = getAdminForm();
  const resetFormButton = document.getElementById("resetForm");
  const refreshProductsButton = document.getElementById("refreshProducts");
  const deleteCurrentProduct = document.getElementById("deleteCurrentProduct");

  if (form) {
    form.addEventListener("submit", handleSubmit);
    const priceInput = form.elements.price;
    if (priceInput) {
      priceInput.addEventListener("input", () => {
        priceInput.value = String(priceInput.value).replace(/\D+/g, "");
      });
    }
  }

  if (resetFormButton) {
    resetFormButton.addEventListener("click", clearForm);
  }

  if (deleteCurrentProduct) {
    deleteCurrentProduct.addEventListener("click", async () => {
      const productId = document.getElementById("productId")?.value.trim();
      try {
        await deleteProductById(productId);
      } catch (error) {
        setMessage(`Gagal menghapus produk: ${error.message}`);
      }
    });
  }

  if (refreshProductsButton) {
    refreshProductsButton.addEventListener("click", renderAdminList);
  }
}

function applyAdminTheme() {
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

window.addEventListener("DOMContentLoaded", async () => {
  if (window.authService && typeof window.authService.getSessionAccount === "function") {
    try {
      const session = await window.authService.getSessionAccount();
      if (!session || session.role !== "admin") {
        window.location.href = "admin-login.html";
        return;
      }
    } catch (e) {
      console.error("Auth check failed:", e);
      window.location.href = "admin-login.html";
      return;
    }
  }
  applyAdminTheme();
  bindAdminActions();
  await renderAdminList();
});
