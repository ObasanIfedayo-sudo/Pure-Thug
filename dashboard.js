document.addEventListener("DOMContentLoaded", async () => {
  // Auth guard
  if (!isLoggedIn()) { window.location.href = "../login.html"; return; }

  // Greeting
  try {
    const payload = JSON.parse(atob(getToken().split(".")[1]));
    document.getElementById("adminGreeting").textContent = `Welcome back, ${payload.username}`;
  } catch {}

  // Logout
  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearToken();
    window.location.href = "../login.html";
  });

  // Load products
  try {
    const products = await apiFetch("/api/products");

    // Stats
    document.getElementById("statTotal").textContent = products.length;
    const cats = new Set(products.map(p => p.category).filter(Boolean));
    document.getElementById("statCategories").textContent = cats.size || "0";
    document.getElementById("statLatest").textContent =
      products[0] ? products[0].name.substring(0, 8).toUpperCase() + "…" : "—";

    // Recent table
    const recent = products.slice(0, 6);
    const wrap = document.getElementById("recentProductsWrap");
    if (recent.length === 0) {
      wrap.innerHTML = `<div class="empty-state"><p>No products yet. <a href="add-product.html" style="color:var(--accent);">Add your first →</a></p></div>`;
      return;
    }

    wrap.innerHTML = `
      <table class="products-table">
        <thead>
          <tr>
            <th></th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${recent.map(p => `
            <tr>
              <td>
                ${p.image_url
                  ? `<img class="table-img" src="${p.image_url}" alt="${p.name}">`
                  : `<div class="table-img-placeholder">PT</div>`}
              </td>
              <td><strong>${p.name}</strong></td>
              <td style="color:rgba(240,236,228,0.4);font-family:var(--font-mono);font-size:0.65rem;letter-spacing:0.1em;text-transform:uppercase;">${p.category || "—"}</td>
              <td style="font-family:var(--font-display);font-size:1.1rem;color:var(--accent);">${formatPrice(p.price)}</td>
              <td>
                <div class="table-actions">
                  <a href="edit-product.html?id=${p.id}" class="btn" style="font-size:0.6rem;padding:7px 14px;">Edit</a>
                  <button class="btn btn-danger" style="font-size:0.6rem;padding:7px 14px;" onclick="deleteProduct('${p.id}', this)">Delete</button>
                </div>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>`;

  } catch (err) {
    document.getElementById("recentProductsWrap").innerHTML =
      `<div class="empty-state"><p>Failed to load products: ${err.message}</p></div>`;
  }
});

async function deleteProduct(id, btn) {
  if (!confirm("Delete this product?")) return;
  btn.disabled = true;
  btn.textContent = "…";
  try {
    await apiFetch(`/api/products/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    showToast("Product deleted");
    btn.closest("tr").remove();
  } catch (err) {
    showToast(err.message, "error");
    btn.disabled = false;
    btn.textContent = "Delete";
  }
}
