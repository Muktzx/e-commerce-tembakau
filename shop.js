const state = {
  search: "",
  category: "Semua",
  wishlist: loadState("wishlist", []),
  cart: loadState("cart", []),
  theme: loadState("theme", "dark"),
};

function formatBackgroundImage(imageUrl) {
  if (!imageUrl) return "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
  if (imageUrl.includes("http://") || imageUrl.includes("https://")) {
    return `url('${imageUrl}')`;
  }
  return imageUrl;
}

function isInWishlist(productId) {
  return state.wishlist.includes(productId);
}

function getCartItem(productId) {
  return state.cart.find((item) => item.id === productId);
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

function updateCartCount() {
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartBadge = document.getElementById("cartCount");
  if (cartBadge) {
    cartBadge.textContent = String(totalItems);
  }
  document.title = `SW Harum | ${totalItems} item di keranjang`;
}

function applyTheme() {
  document.body.classList.toggle("light", state.theme === "light");
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.textContent = state.theme === "light" ? "Mode Gelap" : "Mode Hangat";
  }
  saveState("theme", state.theme);
}

function renderCategories() {
  const categoryFilters = document.getElementById("categoryFilters");
  if (!categoryFilters) return;

  categoryFilters.innerHTML = getCategories()
    .map(
      (category) => `
        <button class="filter-pill ${state.category === category ? "active" : ""}" data-category="${category}" type="button">${category}</button>
      `,
    )
    .join("");

  categoryFilters.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      renderProductsPage();
    });
  });
}

function renderProductsPage() {
  const productGrid = document.getElementById("productGrid");
  if (!productGrid) return;

  const visibleProducts = filteredProducts();
  if (!visibleProducts.length) {
    productGrid.innerHTML = '<div class="empty-state">Produk tidak ditemukan. Coba kata kunci lain.</div>';
    return;
  }

  const template = document.getElementById("productTemplate");
  productGrid.innerHTML = "";

  visibleProducts.forEach((product) => {
    const node = template.content.cloneNode(true);
    const image = node.querySelector(".product-image");
    const card = node.querySelector(".product-card");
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
    detailsBtn.addEventListener("click", () => {
      window.location.href = `detail.html?id=${encodeURIComponent(product.id)}`;
    });

    productGrid.appendChild(node);
  });
}

function renderWishlistPage() {
  const wishlistList = document.getElementById("wishlistList");
  if (!wishlistList) return;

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
    button.addEventListener("click", () => toggleWishlist(Number(button.dataset.removeWish)));
  });
}

function renderCartPage() {
  const cartList = document.getElementById("cartList");
  const cartTotal = document.getElementById("cartTotal");
  const cartSummary = document.getElementById("cartSummary");
  if (!cartList) return;

  if (!state.cart.length) {
    cartList.innerHTML = '<div class="empty-state">Keranjang masih kosong.</div>';
  } else {
    cartList.innerHTML = state.cart
      .map((item) => {
        const product = getProductById(item.id);
        if (!product) return "";
        return `
          <div class="cart-item">
            <div>
              <strong>${product.name}</strong>
              <span>${formatCurrency(product.price)} x ${item.quantity}</span>
            </div>
            <div class="cart-actions-inline">
              <button class="ghost-btn" data-decrease="${product.id}" type="button">-</button>
              <button class="ghost-btn" data-increase="${product.id}" type="button">+</button>
              <button class="ghost-btn" data-remove-cart="${product.id}" type="button">Hapus</button>
            </div>
          </div>
        `;
      })
      .join("");

    cartList.querySelectorAll("[data-increase]").forEach((button) => {
      button.addEventListener("click", () => updateCartItem(Number(button.dataset.increase), 1));
    });

    cartList.querySelectorAll("[data-decrease]").forEach((button) => {
      button.addEventListener("click", () => updateCartItem(Number(button.dataset.decrease), -1));
    });

    cartList.querySelectorAll("[data-remove-cart]").forEach((button) => {
      button.addEventListener("click", () => removeFromCart(Number(button.dataset.removeCart)));
    });
  }

  const total = getCartTotal(state.cart);
  if (cartTotal) {
    cartTotal.textContent = formatCurrency(total);
  }
  if (cartSummary) {
    cartSummary.textContent = `${state.cart.reduce((sum, item) => sum + item.quantity, 0)} item`;
  }
}

function renderCheckoutPage() {
  const checkoutSummary = document.getElementById("checkoutSummary");
  const checkoutTotal = document.getElementById("checkoutTotal");
  if (!checkoutSummary) return;

  if (!state.cart.length) {
    checkoutSummary.innerHTML = '<div class="empty-state">Tambahkan produk ke keranjang untuk melihat ringkasan checkout.</div>';
    if (checkoutTotal) checkoutTotal.textContent = formatCurrency(0);
    return;
  }

  checkoutSummary.innerHTML = state.cart
    .map((item) => {
      const product = getProductById(item.id);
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

  if (checkoutTotal) {
    checkoutTotal.textContent = formatCurrency(getCartTotal(state.cart));
  }
}

function toggleWishlist(productId) {
  if (state.wishlist.includes(productId)) {
    state.wishlist = state.wishlist.filter((id) => id !== productId);
  } else {
    state.wishlist = [...state.wishlist, productId];
  }
  saveState("wishlist", state.wishlist);
  renderAllPages();
}

function addToCart(productId) {
  const current = getCartItem(productId);
  if (current) {
    current.quantity += 1;
  } else {
    state.cart = [...state.cart, { id: productId, quantity: 1 }];
  }
  saveState("cart", state.cart);
  renderAllPages();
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
  renderAllPages();
}

function removeFromCart(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveState("cart", state.cart);
  renderAllPages();
}

function bindThemeToggle() {
  const themeToggle = document.getElementById("themeToggle");
  if (!themeToggle) return;

  themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    applyTheme();
  });
}

function bindSearchInput() {
  const searchInput = document.getElementById("searchInput");
  if (!searchInput) return;

  searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    renderProductsPage();
  });
}

function bindCheckoutForm() {
  const checkoutForm = document.getElementById("checkoutForm");
  if (!checkoutForm) return;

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
      const product = getProductById(item.id);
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
      total: getCartTotal(state.cart),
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
          renderAllPages();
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
      renderAllPages();
      if (paymentMethod === "Instagram") {
        window.location.href = "https://www.instagram.com/berkah_sw_harum?igsh=MTJjZ3NtaHNoenYycg%3D%3D";
      } else {
        window.location.href = "after-checkout.html";
      }
    }
  });
}

function bindScrollButtons() {
  const scrollToProducts = document.getElementById("scrollToProducts");
  if (scrollToProducts) {
    scrollToProducts.addEventListener("click", () => {
      const target = document.getElementById("productsSection") || document.getElementById("products");
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });
  }
}

function bindHeaderCartCount() {
  const cartCount = document.getElementById("cartCount");
  if (cartCount) {
    cartCount.textContent = String(state.cart.reduce((sum, item) => sum + item.quantity, 0));
  }
}

function renderAllPages() {
  renderCategories();
  renderProductsPage();
  renderWishlistPage();
  renderCartPage();
  renderCheckoutPage();
  updateCartCount();
  bindHeaderCartCount();
  applyTheme();
}

async function bootstrapShop() {
  if (typeof loadProductsFromFirebase === "function") {
    await loadProductsFromFirebase();
  }
  renderAllPages();
}

window.addEventListener("DOMContentLoaded", () => {
  bindThemeToggle();
  bindSearchInput();
  bindCheckoutForm();
  bindScrollButtons();
  bootstrapShop();
});
