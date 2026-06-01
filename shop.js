let allProducts = [];

document.addEventListener("DOMContentLoaded", async () => {
  await loadProducts();

  // Filter buttons
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderProducts(btn.dataset.cat);
    });
  });

  // Check URL param for pre-selected category
  const cat = new URLSearchParams(window.location.search).get("category");
  if (cat) {
    const matchBtn = document.querySelector(`.filter-btn[data-cat="${cat}"]`);
    if (matchBtn) {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      matchBtn.classList.add("active");
    }
  }
});

async function loadProducts() {
  const grid = document.getElementById("products");
  try {
    allProducts = await apiFetch("/api/products");
    const cat = new URLSearchParams(window.location.search).get("category") || "";
    renderProducts(cat);
  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
      </svg>
      <p>Could not load products. Is the server running?</p>
    </div>`;
    console.error(err);
  }
}

function renderProducts(cat = "") {
  const grid = document.getElementById("products");
  const countEl = document.getElementById("productCount");

  const filtered = cat
    ? allProducts.filter(p => (p.category || "").toLowerCase() === cat.toLowerCase())
    : allProducts;

  countEl.textContent = `${filtered.length} product${filtered.length !== 1 ? "s" : ""}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <svg width="48" height="48" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"/>
      </svg>
      <p>No products in this category yet</p>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const imgHTML = p.image_url
      ? `<img src="${p.image_url}" alt="${p.name}" loading="lazy">`
      : `<div class="placeholder-img">PT</div>`;

    return `
      <a href="product.html?id=${p.id}" class="product-card">
        <div class="product-card-img">
          ${imgHTML}
          ${p.category ? `<div class="product-card-badge">${p.category}</div>` : ""}
          <div class="product-card-overlay">
            <span class="btn btn-accent" style="pointer-events:none;">View Product</span>
          </div>
        </div>
        <div class="product-card-body">
          <div>
            <div class="product-card-name">${p.name}</div>
            ${p.category ? `<div class="product-card-category">${p.category}</div>` : ""}
          </div>
          <div class="product-card-price">${formatPrice(p.price)}</div>
        </div>
      </a>`;
  }).join("");
}
