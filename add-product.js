document.addEventListener("DOMContentLoaded", () => {
  if (!isLoggedIn()) { window.location.href = "../login.html"; return; }

  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearToken(); window.location.href = "../login.html";
  });

  // Image preview
  document.getElementById("image_url").addEventListener("input", e => {
    const val = e.target.value.trim();
    const wrap = document.getElementById("imgPreviewWrap");
    const img  = document.getElementById("imgPreview");
    if (val) { img.src = val; wrap.style.display = "block"; }
    else      { wrap.style.display = "none"; }
  });

  // Submit
  document.getElementById("submitBtn").addEventListener("click", handleSubmit);
});

async function handleSubmit() {
  const btn      = document.getElementById("submitBtn");
  const errEl    = document.getElementById("errorMsg");
  const successEl = document.getElementById("successMsg");
  errEl.textContent = "";
  successEl.textContent = "";

  const name      = document.getElementById("name").value.trim();
  const price     = document.getElementById("price").value.trim();
  const category  = document.getElementById("category").value;
  const sizes     = document.getElementById("sizes").value.trim();
  const stock     = document.getElementById("stock").value.trim();
  const image_url = document.getElementById("image_url").value.trim();
  const description = document.getElementById("description").value.trim();

  if (!name || !price) {
    errEl.textContent = "Name and price are required.";
    return;
  }

  const product = {
    name,
    price: Number(price),
    category:    category    || null,
    sizes:       sizes       || null,
    stock:       stock       ? Number(stock) : null,
    image_url:   image_url   || null,
    description: description || null,
  };

  btn.disabled = true;
  btn.textContent = "Uploading…";

  try {
    await apiFetch("/api/products", {
      method: "POST",
      headers: authHeaders(),     // ← "Bearer <token>" (fixed)
      body: JSON.stringify(product),
    });

    successEl.textContent = "✓ Product uploaded successfully!";
    showToast("Product added to store");

    // Clear form
    ["name","price","sizes","stock","image_url","description"].forEach(id => {
      document.getElementById(id).value = "";
    });
    document.getElementById("category").value = "";
    document.getElementById("imgPreviewWrap").style.display = "none";

  } catch (err) {
    errEl.textContent = err.message || "Upload failed. Try again.";
    showToast(err.message || "Upload failed", "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Upload Product";
  }
}
