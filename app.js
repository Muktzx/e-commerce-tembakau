const state = {
  search: "",
  category: "Semua",
  wishlist: loadState("wishlist", []),
  cart: loadState("cart", []),
  theme: loadState("theme", "dark"),
};

const productGrid = document.getElementById("productGrid");
const wishlistList = document.getElementById("wishlistList");
const cartList = document.getElementById("cartList");
const cartTotal = document.getElementById("cartTotal");
const checkoutSummary = document.getElementById("checkoutSummary");
const checkoutTotal = document.getElementById("checkoutTotal");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const checkoutForm = document.getElementById("checkoutForm");
const themeToggle = document.getElementById("themeToggle");
const scrollToProducts = document.getElementById("scrollToProducts");

let categories = ["Semua"];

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

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

function formatBackgroundImage(imageUrl) {
  if (!imageUrl) return "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
  if (imageUrl.includes("http://") || imageUrl.includes("https://")) {
    return `url('${imageUrl}')`;
  }
  return imageUrl;
}

function getCategories() {
  return ["Semua", ...new Set(PRODUCTS.map((product) => product.category))];
}

function filteredProducts() {
  return PRODUCTS.filter((product) => {
    const matchesSearch = [product.name, product.category, product.description]
      .join(" ")
      .toLowerCase()
      .includes(state.search.toLowerCase());
    const matchesCategory = state.category === "Semua" || product.category === state.category;
    return matchesSearch && matchesCategory;
  });
}

function isInWishlist(productId) {
  return state.wishlist.includes(productId);
}

function getCartItem(productId) {
  return state.cart.find((item) => item.id === productId);
}

function computeTotal(cartItems) {
  return cartItems.reduce((sum, item) => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

function updateCartCount() {
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  document.title = `SW Harum | ${totalItems} item di keranjang`;
}

function renderCategories() {
  categories = getCategories();
  categoryFilters.innerHTML = categories
    .map(
      (category) => `
        <button class="filter-pill ${state.category === category ? "active" : ""}" data-category="${category}" type="button">${category}</button>
      `,
    )
    .join("");

  categoryFilters.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      renderAll();
    });
  });
}

function renderProducts() {
  const visibleProducts = filteredProducts();

  if (!visibleProducts.length) {
    productGrid.innerHTML = '<div class="empty-state">Produk tidak ditemukan. Coba kata kunci lain.</div>';
    return;
  }

  const template = document.getElementById("productTemplate");
  productGrid.innerHTML = "";

  visibleProducts.forEach((product) => {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".product-card");
    const image = node.querySelector(".product-image");
    const badge = node.querySelector(".badge");
    const wishBtn = node.querySelector(".wish-btn");
    const title = node.querySelector("h3");
    const desc = node.querySelector(".product-desc");
    const price = node.querySelector(".price");
    const stock = node.querySelector(".stock");
    const addCartBtn = node.querySelector(".add-cart-btn");
    const detailsBtn = node.querySelector(".details-btn");

    image.style.backgroundImage = formatBackgroundImage(product.image);
    badge.textContent = product.category;
    wishBtn.classList.toggle("active", isInWishlist(product.id));
    wishBtn.textContent = isInWishlist(product.id) ? "♥" : "♡";
    title.textContent = product.name;
    desc.textContent = product.description;
    price.textContent = formatCurrency(product.price);
    stock.textContent = product.stock;

    card.style.cursor = "pointer";
    card.addEventListener("click", () => {
      window.location.href = `detail.html?id=${encodeURIComponent(product.id)}`;
    });

    wishBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleWishlist(product.id);
    });

    addCartBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      addToCart(product.id);
    });

    detailsBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      window.location.href = `detail.html?id=${encodeURIComponent(product.id)}`;
    });

    productGrid.appendChild(node);
  });
}

function renderWishlist() {
  const items = PRODUCTS.filter((product) => state.wishlist.includes(product.id));

  if (!items.length) {
    wishlistList.innerHTML = '<div class="empty-state">Belum ada produk yang disukai.</div>';
    return;
  }

  wishlistList.innerHTML = items
    .map(
      (product) => `
        <div class="cart-item">
          <div>
            <strong>${product.name}</strong>
            <span>${product.category} • ${formatCurrency(product.price)}</span>
          </div>
          <button class="ghost-btn" data-remove-wish="${product.id}" type="button">Hapus</button>
        </div>
      `,
    )
    .join("");

  wishlistList.querySelectorAll("[data-remove-wish]").forEach((button) => {
    button.addEventListener("click", () => {
      toggleWishlist(button.dataset.removeWish);
    });
  });
}

function renderCart() {
  if (!state.cart.length) {
    cartList.innerHTML = '<div class="empty-state">Keranjang masih kosong.</div>';
  } else {
    cartList.innerHTML = state.cart
      .map((item) => {
        const product = PRODUCTS.find((entry) => entry.id === item.id);
        if (!product) return "";
        return `
          <div class="cart-item">
            <div>
              <strong>${product.name}</strong>
              <span>${formatCurrency(product.price)} x ${item.quantity}</span>
            </div>
            <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
              <button class="ghost-btn" data-decrease="${product.id}" type="button">-</button>
              <button class="ghost-btn" data-increase="${product.id}" type="button">+</button>
              <button class="ghost-btn" data-remove-cart="${product.id}" type="button">Hapus</button>
            </div>
          </div>
        `;
      })
      .join("");

    cartList.querySelectorAll("[data-increase]").forEach((button) => {
      button.addEventListener("click", () => updateCartItem(button.dataset.increase, 1));
    });

    cartList.querySelectorAll("[data-decrease]").forEach((button) => {
      button.addEventListener("click", () => updateCartItem(button.dataset.decrease, -1));
    });

    cartList.querySelectorAll("[data-remove-cart]").forEach((button) => {
      button.addEventListener("click", () => removeFromCart(button.dataset.removeCart));
    });
  }

  const total = computeTotal(state.cart);
  cartTotal.textContent = formatCurrency(total);
}

function renderCheckout() {
  if (!state.cart.length) {
    checkoutSummary.innerHTML = '<div class="empty-state">Tambahkan produk ke keranjang untuk melihat ringkasan checkout.</div>';
    checkoutTotal.textContent = formatCurrency(0);
    return;
  }

  checkoutSummary.innerHTML = state.cart
    .map((item) => {
      const product = PRODUCTS.find((entry) => entry.id === item.id);
      if (!product) return "";
      return `
        <div class="receipt-item">
          <div>
            <strong>${product.name}</strong>
            <span>${item.quantity} item</span>
          </div>
          <span>${formatCurrency(product.price * item.quantity)}</span>
        </div>
      `;
    })
    .join("");

  checkoutTotal.textContent = formatCurrency(computeTotal(state.cart));
}

function toggleWishlist(productId) {
  if (state.wishlist.includes(productId)) {
    state.wishlist = state.wishlist.filter((id) => id !== productId);
  } else {
    state.wishlist = [...state.wishlist, productId];
  }
  saveState("wishlist", state.wishlist);
  renderAll();
}

function addToCart(productId) {
  const current = getCartItem(productId);
  if (current) {
    current.quantity += 1;
  } else {
    state.cart = [...state.cart, { id: productId, quantity: 1 }];
  }
  saveState("cart", state.cart);
  renderAll();
  document.getElementById("cart").scrollIntoView({ behavior: "smooth", block: "start" });
}

function updateCartItem(productId, delta) {
  const item = getCartItem(productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }
  saveState("cart", state.cart);
  renderAll();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveState("cart", state.cart);
  renderAll();
}

function applyTheme() {
  document.body.classList.toggle("light", state.theme === "light");
  themeToggle.textContent = state.theme === "light" ? "Mode Gelap" : "Mode Hangat";
  saveState("theme", state.theme);
}

function renderAll() {
  renderCategories();
  renderProducts();
  renderWishlist();
  renderCart();
  renderCheckout();
  updateCartCount();
  applyTheme();
}

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderProducts();
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.cart.length) {
    window.alert("Keranjang masih kosong. Tambahkan produk terlebih dahulu.");
    return;
  }

  const sessionRaw = localStorage.getItem("swHarumAuthSession");
  if (!sessionRaw) {
    window.alert("Silakan login terlebih dahulu untuk membuat pesanan.");
    window.location.href = "login.html";
    return;
  }
  const session = JSON.parse(sessionRaw);

  if (session.role === "admin") {
    window.alert("Admin tidak dapat membuat pesanan belanja.");
    return;
  }

  const formData = new FormData(checkoutForm);
  const itemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const paymentMethod = formData.get("payment");
  const orderId = `SW-${Date.now()}`;

  // Get order details
  const orderItems = state.cart.map(item => {
    const product = PRODUCTS.find((entry) => entry.id === item.id);
    return {
      id: item.id,
      name: product ? product.name : "Produk",
      price: product ? product.price : 0,
      quantity: item.quantity
    };
  });

  const orderData = {
    orderId,
    userId: session.id,
    username: session.username,
    name: String(formData.get("name") || "Pelanggan"),
    phone: String(formData.get("phone") || ""),
    address: String(formData.get("address") || ""),
    payment: String(paymentMethod || "Transfer bank"),
    total: computeTotal(state.cart),
    items: orderItems,
    itemCount,
    status: "Pending",
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  if (window.firebaseService && window.firebaseService.isReady()) {
    const db = firebase.firestore();
    db.collection("orders").doc(orderId).set(orderData)
      .then(() => {
        sessionStorage.setItem("lastCheckout", JSON.stringify({
          ...orderData,
          createdAt: new Date().toISOString()
        }));
        state.cart = [];
        saveState("cart", state.cart);
        renderAll();
        if (paymentMethod === "Instagram") {
          window.location.href = "https://www.instagram.com/berkah_sw_harum?igsh=MTJjZ3NtaHNoenYycg%3D%3D";
        } else {
          window.location.href = "after-checkout.html";
        }
      })
      .catch(error => {
        console.error("Firebase error saving order:", error);
        window.alert("Gagal menyimpan pesanan ke database: " + error.message);
      });
  } else {
    // Fallback local-only
    sessionStorage.setItem("lastCheckout", JSON.stringify({
      ...orderData,
      createdAt: new Date().toISOString()
    }));
    state.cart = [];
    saveState("cart", state.cart);
    renderAll();
    if (paymentMethod === "Instagram") {
      window.location.href = "https://www.instagram.com/berkah_sw_harum?igsh=MTJjZ3NtaHNoenYycg%3D%3D";
    } else {
      window.location.href = "after-checkout.html";
    }
  }
});

themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "light" ? "dark" : "light";
  applyTheme();
});

scrollToProducts.addEventListener("click", () => {
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

window.addEventListener("DOMContentLoaded", async () => {
  if (typeof loadProductsFromFirebase === "function") {
    await loadProductsFromFirebase();
  }
  applyTheme();
  renderAll();
});
