document.addEventListener("DOMContentLoaded", async () => {
  if (!isLoggedIn()) { window.location.href = "../login.html"; return; }

  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearToken(); window.location.href = "../login.html";
  });

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) { window.location.href = "manage-products.html"; return; }

  try {
    const p = await apiFetch(`/api/products/${id}`);
    document.getElementById("productNameSub").textContent = p.name;
    renderForm(p);
  } catch (err) {
    document.getElementById("formWrap").innerHTML =
      `<div class="empty-state"><p>Product not found.</p></div>`;
  }
});

function renderForm(p) {
  const wrap = document.getElementById("formWrap");
  wrap.innerHTML = `
    <div class="add-product-grid">
      <div class="form-field">
        <label for="name">Product Name *</label>
        <input type="text" id="name" value="${p.name || ""}" required>
      </div>
      <div class="form-field">
        <label for="price">Price (₦) *</label>
        <input type="number" id="price" value="${p.price || ""}" min="0" required>
      </div>
      <div class="form-field">
        <label for="category">Category</label>
        <select id="category">
          <option value="">Select category</option>
          ${["hoodies","tees","joggers","accessories"].map(c =>
            `<option value="${c}" ${(p.category||"").toLowerCase()===c?"selected":""}>${c.charAt(0).toUpperCase()+c.slice(1)}</option>`
          ).join("")}
        </select>
      </div>
      <div class="form-field">
        <label for="sizes">Sizes (comma-separated)</label>
        <input type="text" id="sizes" value="${p.sizes || ""}">
      </div>
      <div class="form-field">
        <label for="stock">Stock Quantity</label>
        <input type="number" id="stock" value="${p.stock ?? ""}" min="0">
      </div>
      <div class="form-field">
        <label for="image_url">Image URL</label>
        <input type="url" id="image_url" value="${p.image_url || ""}">
      </div>
      <div class="form-field full">
        <label for="description">Description</label>
        <textarea id="description" rows="4">${p.description || ""}</textarea>
      </div>
    </div>

    ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}"
      style="max-width:200px;max-height:200px;object-fit:cover;border:1px solid var(--border);margin-bottom:24px;">` : ""}

    <div style="display:flex;gap:12px;margin-top:8px;">
      <button class="btn btn-accent" id="saveBtn" style="padding:14px 36px;">Save Changes</button>
      <a href="manage-products.html" class="btn btn-ghost">Cancel</a>
    </div>
    <p class="error-msg" id="errorMsg"></p>
    <p class="success-msg" id="successMsg"></p>`;

  document.getElementById("saveBtn").addEventListener("click", () => handleUpdate(p.id));
}

async function handleUpdate(id) {
  const btn = document.getElementById("saveBtn");
  const errEl = document.getElementById("errorMsg");
  const successEl = document.getElementById("successMsg");
  errEl.textContent = "";
  successEl.textContent = "";

  const name      = document.getElementById("name").value.trim();
  const price     = document.getElementById("price").value.trim();

  if (!name || !price) { errEl.textContent = "Name and price are required."; return; }

  const updates = {
    name,
    price:       Number(price),
    category:    document.getElementById("category").value || null,
    sizes:       document.getElementById("sizes").value.trim() || null,
    stock:       document.getElementById("stock").value ? Number(document.getElementById("stock").value) : null,
    image_url:   document.getElementById("image_url").value.trim() || null,
    description: document.getElementById("description").value.trim() || null,
  };

  btn.disabled = true;
  btn.textContent = "Saving…";

  try {
    await apiFetch(`/api/products/${id}`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify(updates),
    });
    successEl.textContent = "✓ Product updated successfully!";
    showToast("Product updated");
  } catch (err) {
    errEl.textContent = err.message || "Update failed.";
    showToast(err.message || "Update failed", "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Save Changes";
  }
}
