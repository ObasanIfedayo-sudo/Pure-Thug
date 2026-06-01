document.addEventListener("DOMContentLoaded", () => {
  // If already logged in, go to dashboard
  if (isLoggedIn()) window.location.href = "admin/dashboard.html";

  const btn = document.getElementById("loginBtn");
  const errEl = document.getElementById("errorMsg");

  btn.addEventListener("click", handleLogin);
  document.addEventListener("keydown", e => { if (e.key === "Enter") handleLogin(); });

  async function handleLogin() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    errEl.textContent = "";

    if (!username || !password) {
      errEl.textContent = "Please enter both username and password.";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Signing in…";

    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      setToken(data.token);
      window.location.href = "admin/dashboard.html";

    } catch (err) {
      errEl.textContent = err.message.includes("Failed to fetch")
        ? "Cannot reach server. Make sure the backend is running."
        : err.message || "Login failed. Please try again.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Sign In";
    }
  }
});
