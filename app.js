// ── Homepage: featured products ───────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("featuredProducts");
  if (!grid) return;

  try {
    const products = await apiFetch("/api/products");
    const featured = products.slice(0, 3);

    if (featured.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
        <p>No products yet — check back soon.</p>
      </div>`;
      return;
    }

    grid.innerHTML = featured.map(renderCard).join("");

  } catch (err) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <p>Could not load products</p>
    </div>`;
    console.error(err);
  }

  // Animate hero counter
  const counter = document.getElementById("heroCounter");
  if (counter) {
    let n = 0;
    const interval = setInterval(() => {
      n += Math.floor(Math.random() * 40) + 10;
      if (n >= 100) { n = 100; clearInterval(interval); }
      counter.textContent = String(n).padStart(3, "0");
    }, 60);
  }
});

function renderCard(p) {
  const imgHTML = p.image_url
    ? `<img src="${p.image_url}" alt="${p.name}" loading="lazy">`
    : `<div class="placeholder-img">PT</div>`;

  const category = p.category
    ? `<div class="product-card-category">${p.category}</div>` : "";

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
          ${category}
        </div>
        <div class="product-card-price">${formatPrice(p.price)}</div>
      </div>
    </a>`;
}
