const DEFAULT_PRODUCTS = [
  {
    id: "dewa-bacco-kretek",
    name: "Dewa Bacco Kretek",
    category: "Utama",
    price: 13000,
    stock: "Ready",
    description: "Produk utama Dewa Bacco Kretek dengan kemasan yang sudah siap dijual satuan.",
    image: "linear-gradient(135deg, rgba(98, 18, 28, 0.95), rgba(196, 87, 62, 0.72))",
  },
  {
    id: "dewa-bacco-mild",
    name: "Dewa Bacco Mild",
    category: "Aneka Rasa",
    price: 13000,
    stock: "Ready",
    description: "Varian mild dengan rasa yang lebih halus untuk penikmat tembakau yang ringan.",
    image: "linear-gradient(135deg, rgba(31, 31, 34, 0.95), rgba(116, 116, 122, 0.72))",
  },
  {
    id: "dewa-bacco-bold",
    name: "Dewa Bacco Bold",
    category: "Aneka Rasa",
    price: 13000,
    stock: "Ready",
    description: "Karakter bold dengan sensasi yang lebih tegas untuk pelanggan yang suka rasa kuat.",
    image: "linear-gradient(135deg, rgba(20, 20, 20, 0.95), rgba(163, 44, 32, 0.75))",
  },
  {
    id: "dewa-bacco-samtek",
    name: "Dewa Bacco Samtek",
    category: "Aneka Rasa",
    price: 13000,
    stock: "Ready",
    description: "Varian samtek yang cocok untuk pelanggan yang mencari sensasi khas dan berbeda.",
    image: "linear-gradient(135deg, rgba(51, 40, 22, 0.95), rgba(188, 146, 68, 0.65))",
  },
  {
    id: "dewa-bacco-double-click",
    name: "Dewa Bacco Double Click",
    category: "Aneka Rasa",
    price: 13000,
    stock: "Ready",
    description: "Pilihan double click dengan rasa lebih unik untuk pembeli yang ingin variasi baru.",
    image: "linear-gradient(135deg, rgba(17, 66, 97, 0.95), rgba(76, 164, 199, 0.72))",
  },
  {
    id: "dewa-bacco-aple",
    name: "Dewa Bacco Aple",
    category: "Aneka Rasa",
    price: 13000,
    stock: "Ready",
    description: "Varian aple dengan aroma manis-segar yang mudah diterima berbagai kalangan.",
    image: "linear-gradient(135deg, rgba(45, 113, 52, 0.95), rgba(132, 188, 83, 0.72))",
  },
  {
    id: "dewa-bacco-whisky",
    name: "Dewa Bacco Whisky",
    category: "Aneka Rasa",
    price: 13000,
    stock: "Ready",
    description: "Rasa whisky dengan karakter aroma lebih dewasa dan premium.",
    image: "linear-gradient(135deg, rgba(42, 26, 16, 0.95), rgba(140, 87, 52, 0.72))",
  },
];

let PRODUCTS = [...DEFAULT_PRODUCTS];

function normalizeId(productId) {
  return String(productId);
}

function normalizeProduct(product, fallbackIndex = 0) {
  return {
    id: normalizeId(product.id || product.slug || `product-${fallbackIndex + 1}`),
    name: product.name || "Produk Baru",
    category: product.category || "Aneka Rasa",
    price: Number(product.price) || 0,
    stock: product.stock || "Ready",
    description: product.description || "Deskripsi produk belum diisi.",
    image: product.image || product.imageUrl || "linear-gradient(135deg, rgba(98, 18, 28, 0.95), rgba(196, 87, 62, 0.72))",
  };
}

function setProducts(nextProducts) {
  PRODUCTS = nextProducts.map((product, index) => normalizeProduct(product, index));
  window.PRODUCTS = PRODUCTS;
  return PRODUCTS;
}

function getDefaultProducts() {
  return DEFAULT_PRODUCTS.map((product, index) => normalizeProduct(product, index));
}

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const value = raw ? JSON.parse(raw) : fallback;
    if (key === "wishlist") {
      return Array.isArray(value) ? value.map(normalizeId) : fallback;
    }
    if (key === "cart") {
      return Array.isArray(value)
        ? value.map((item) => ({ id: normalizeId(item.id), quantity: Number(item.quantity) || 1 }))
        : fallback;
    }
    return value;
  } catch {
    return fallback;
  }
}

function saveState(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getCartTotal(cartItems) {
  return cartItems.reduce((sum, item) => {
    const product = PRODUCTS.find((entry) => entry.id === normalizeId(item.id));
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

function getProductById(productId) {
  return PRODUCTS.find((product) => product.id === normalizeId(productId));
}

function getCategories() {
  return ["Semua", ...new Set(PRODUCTS.map((product) => product.category))];
}

async function loadProductsFromFirebase() {
  if (!window.firebaseService || !window.firebaseService.isReady()) {
    return setProducts(getDefaultProducts());
  }

  const remoteProducts = await window.firebaseService.listProducts();
  if (remoteProducts.length) {
    return setProducts(remoteProducts);
  }

  return setProducts(getDefaultProducts());
}

window.PRODUCTS = PRODUCTS;
window.setProducts = setProducts;
window.getDefaultProducts = getDefaultProducts;
window.loadProductsFromFirebase = loadProductsFromFirebase;

// Global Shopping Helpers
function isInWishlist(productId) {
  const wishlist = loadState("wishlist", []);
  return wishlist.includes(String(productId));
}

function toggleWishlist(productId) {
  let wishlist = loadState("wishlist", []);
  productId = String(productId);
  if (wishlist.includes(productId)) {
    wishlist = wishlist.filter((id) => id !== productId);
  } else {
    wishlist = [...wishlist, productId];
  }
  saveState("wishlist", wishlist);
  
  if (typeof state !== "undefined" && state.wishlist) {
    state.wishlist = wishlist;
  }
  if (typeof renderAll === "function") renderAll();
  if (typeof renderAllPages === "function") renderAllPages();
  if (typeof renderCartCount === "function") renderCartCount();
  if (typeof updateNavbarCartCount === "function") updateNavbarCartCount();
}

function addToCart(productId) {
  let cart = loadState("cart", []);
  productId = String(productId);
  const current = cart.find((item) => String(item.id) === productId);
  if (current) {
    current.quantity += 1;
  } else {
    cart = [...cart, { id: productId, quantity: 1 }];
  }
  saveState("cart", cart);

  if (typeof state !== "undefined" && state.cart) {
    state.cart = cart;
  }
  if (typeof renderAll === "function") renderAll();
  if (typeof renderAllPages === "function") renderAllPages();
  if (typeof renderCartCount === "function") renderCartCount();
  if (typeof updateNavbarCartCount === "function") updateNavbarCartCount();
  
  const cartEl = document.getElementById("cart");
  if (cartEl) {
    cartEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

window.isInWishlist = isInWishlist;
window.toggleWishlist = toggleWishlist;
window.addToCart = addToCart;
