document.addEventListener("DOMContentLoaded", async () => {
  if (!isLoggedIn()) { window.location.href = "../login.html"; return; }

  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearToken(); window.location.href = "../login.html";
  });

  await loadProducts();
});

async function loadProducts() {
  const wrap = document.getElementById("tableWrap");
  const countEl = document.getElementById("productCount");
  try {
    const products = await apiFetch("/api/products");
    countEl.textContent = `${products.length} product${products.length !== 1 ? "s" : ""}`;

    if (products.length === 0) {
      wrap.innerHTML = `<div class="empty-state">
        <p>No products yet. <a href="add-product.html" style="color:var(--accent);">Add your first →</a></p>
      </div>`;
      return;
    }

    wrap.innerHTML = `
      <table class="products-table">
        <thead>
          <tr>
            <th></th>
            <th>Name</th>
            <th>Category</th>
            <th>Sizes</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${products.map(p => `
            <tr id="row-${p.id}">
              <td>
                ${p.image_url
                  ? `<img class="table-img" src="${p.image_url}" alt="${p.name}">`
                  : `<div class="table-img-placeholder">PT</div>`}
              </td>
              <td><strong>${p.name}</strong></td>
              <td style="color:rgba(240,236,228,0.4);font-family:var(--font-mono);font-size:0.65rem;letter-spacing:0.1em;text-transform:uppercase;">${p.category || "—"}</td>
              <td style="font-family:var(--font-mono);font-size:0.65rem;color:rgba(240,236,228,0.5);">${p.sizes || "—"}</td>
              <td style="font-family:var(--font-display);font-size:1.1rem;color:var(--accent);">${formatPrice(p.price)}</td>
              <td>
                <div class="table-actions">
                  <a href="edit-product.html?id=${p.id}" class="btn" style="font-size:0.6rem;padding:7px 14px;">Edit</a>
                  <button class="btn btn-danger" style="font-size:0.6rem;padding:7px 14px;"
                    onclick="deleteProduct('${p.id}', this)">Delete</button>
                </div>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>`;

  } catch (err) {
    wrap.innerHTML = `<div class="empty-state"><p>Error: ${err.message}</p></div>`;
  }
}

async function deleteProduct(id, btn) {
  if (!confirm("Permanently delete this product?")) return;
  btn.disabled = true;
  btn.textContent = "…";
  try {
    await apiFetch(`/api/products/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    document.getElementById(`row-${id}`)?.remove();
    showToast("Product deleted");
    // Update count
    const rows = document.querySelectorAll(".products-table tbody tr").length;
    document.getElementById("productCount").textContent = `${rows} product${rows !== 1 ? "s" : ""}`;
  } catch (err) {
    showToast(err.message, "error");
    btn.disabled = false;
    btn.textContent = "Delete";
  }
}
