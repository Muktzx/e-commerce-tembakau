const detailState = {
  product: null,
  reviews: [],
  theme: loadState("theme", "dark"),
};

function formatBackgroundImage(imageUrl) {
  if (!imageUrl) return "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
  if (imageUrl.includes("http://") || imageUrl.includes("https://")) {
    return `url('${imageUrl}')`;
  }
  return imageUrl;
}

function getQueryProductId() {
  return new URLSearchParams(window.location.search).get("id");
}

function getReviewKey(productId) {
  return `reviews-${productId}`;
}

function loadReviews(productId) {
  return loadState(getReviewKey(productId), []);
}

function saveReviews(productId, reviews) {
  saveState(getReviewKey(productId), reviews);
}

function renderTheme() {
  document.body.classList.toggle("light", detailState.theme === "light");
  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.textContent = detailState.theme === "light" ? "Mode Gelap" : "Mode Hangat";
  }
  saveState("theme", detailState.theme);
}

function renderCartCount() {
  const cartCount = document.getElementById("cartCount");
  if (cartCount) {
    const cart = loadState("cart", []);
    cartCount.textContent = String(cart.reduce((sum, item) => sum + item.quantity, 0));
  }
}

function renderProductDetail(product) {
  const detailContent = document.getElementById("detailContent");
  const detailNotFound = document.getElementById("detailNotFound");
  const wishlistBtn = document.getElementById("wishlistBtn");
  const addToCartBtn = document.getElementById("addToCartBtn");

  if (!product) {
    if (detailNotFound) detailNotFound.hidden = false;
    if (detailContent) detailContent.hidden = true;
    return;
  }

  if (detailNotFound) detailNotFound.hidden = true;
  if (detailContent) detailContent.hidden = false;

  document.getElementById("detailImage").style.backgroundImage = formatBackgroundImage(product.image);
  document.getElementById("detailCategory").textContent = product.category;
  document.getElementById("detailTitle").textContent = product.name;
  document.getElementById("detailPrice").textContent = formatCurrency(product.price);
  document.getElementById("detailStock").textContent = product.stock;
  document.getElementById("detailDescription").textContent = product.description;
  document.title = `SW Harum | ${product.name}`;

  const specs = [
    { label: "Nama produk", value: product.name },
    { label: "Kategori", value: product.category },
    { label: "Harga", value: formatCurrency(product.price) },
    { label: "Stok", value: product.stock },
    { label: "ID produk", value: product.id },
  ];

  document.getElementById("detailSpecs").innerHTML = specs
    .map(
      (item) => `
        <div class="spec-item">
          <span>${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `,
    )
    .join("");

  if (wishlistBtn) {
    wishlistBtn.textContent = isInWishlist(product.id) ? "Hapus Suka" : "Sukai Produk";
    wishlistBtn.onclick = () => {
      toggleWishlist(product.id);
      wishlistBtn.textContent = isInWishlist(product.id) ? "Hapus Suka" : "Sukai Produk";
    };
  }

  if (addToCartBtn) {
    addToCartBtn.onclick = () => addToCart(product.id);
  }
}

function renderReviews(productId) {
  const reviewList = document.getElementById("reviewList");
  const averageRating = document.getElementById("averageRating");
  const ratingCount = document.getElementById("ratingCount");

  detailState.reviews = loadReviews(productId);

  if (!detailState.reviews.length) {
    if (reviewList) reviewList.innerHTML = '<div class="empty-state">Belum ada ulasan.</div>';
    if (averageRating) averageRating.textContent = "0.0";
    if (ratingCount) ratingCount.textContent = "0 ulasan";
    return;
  }

  const total = detailState.reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
  const average = total / detailState.reviews.length;

  if (averageRating) averageRating.textContent = average.toFixed(1);
  if (ratingCount) ratingCount.textContent = `${detailState.reviews.length} ulasan`;

  if (reviewList) {
    reviewList.innerHTML = detailState.reviews
      .map(
        (review) => `
          <article class="review-item">
            <div class="review-top">
              <strong>${review.name}</strong>
              <span>${"★".repeat(Number(review.rating))}</span>
            </div>
            <p>${review.comment}</p>
          </article>
        `,
      )
      .join("");
  }
}

function renderRelatedProducts(product) {
  const relatedProducts = document.getElementById("relatedProducts");
  if (!relatedProducts) return;

  const related = PRODUCTS.filter((item) => item.id !== product.id).slice(0, 4);
  if (!related.length) {
    relatedProducts.innerHTML = '<div class="empty-state">Belum ada produk terkait.</div>';
    return;
  }

  const template = document.getElementById("productTemplate");
  relatedProducts.innerHTML = "";
  related.forEach((item) => {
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

    image.style.backgroundImage = formatBackgroundImage(item.image);
    badge.textContent = item.category;
    wishBtn.classList.toggle("active", isInWishlist(item.id));
    wishBtn.textContent = isInWishlist(item.id) ? "♥" : "♡";
    title.textContent = item.name;
    desc.textContent = item.description;
    price.textContent = formatCurrency(item.price);
    stock.textContent = item.stock;

    card.style.cursor = "pointer";
    card.addEventListener("click", () => {
      window.location.href = `detail.html?id=${encodeURIComponent(item.id)}`;
    });

    wishBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleWishlist(item.id);
      renderProductDetail(detailState.product);
    });
    addCartBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      addToCart(item.id);
    });
    detailsBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      window.location.href = `detail.html?id=${encodeURIComponent(item.id)}`;
    });

    relatedProducts.appendChild(node);
  });
}

function bindReviewForm(productId) {
  const reviewForm = document.getElementById("reviewForm");
  if (!reviewForm) return;

  reviewForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(reviewForm);
    const nextReview = {
      name: String(formData.get("name") || "Anonim"),
      rating: Number(formData.get("rating") || 5),
      comment: String(formData.get("comment") || ""),
      createdAt: new Date().toISOString(),
    };

    const reviews = loadReviews(productId);
    reviews.unshift(nextReview);
    saveReviews(productId, reviews);
    reviewForm.reset();
    renderReviews(productId);
  });
}

async function initDetailPage() {
  if (typeof loadProductsFromFirebase === "function") {
    await loadProductsFromFirebase();
  }

  const productId = getQueryProductId();
  const product = productId ? getProductById(productId) : null;
  detailState.product = product;

  renderTheme();
  renderCartCount();
  renderProductDetail(product);

  if (product) {
    renderReviews(product.id);
    renderRelatedProducts(product);
    bindReviewForm(product.id);
  }

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      detailState.theme = detailState.theme === "light" ? "dark" : "light";
      renderTheme();
    });
  }
}

window.addEventListener("DOMContentLoaded", initDetailPage);