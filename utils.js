// ── API Config ────────────────────────────────────────────────────────────────
const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:3000"
  : ""; // ← replace with your deployed backend URL e.g. "https://your-app.onrender.com"

// ── Auth helpers ──────────────────────────────────────────────────────────────
function getToken() { return localStorage.getItem("token"); }
function setToken(t) { localStorage.setItem("token", t); }
function clearToken() { localStorage.removeItem("token"); }
function isLoggedIn() { return !!getToken(); }

function authHeaders() {
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${getToken()}`
  };
}

// ── API wrapper ───────────────────────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || `HTTP ${res.status}`);
  return data;
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = "success") {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className = `toast${type === "error" ? " error" : ""}`;
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => el.classList.remove("show"), 3500);
}

// ── Custom cursor ─────────────────────────────────────────────────────────────
function initCursor() {
  const dot  = document.createElement("div"); dot.className  = "cursor";
  const ring = document.createElement("div"); ring.className = "cursor-ring";
  document.body.append(dot, ring);
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener("mousemove", e => { mx = e.clientX; my = e.clientY; });
  function loop() {
    dot.style.left  = mx + "px"; dot.style.top  = my + "px";
    rx += (mx - rx) * 0.14;    ry += (my - ry) * 0.14;
    ring.style.left = rx + "px"; ring.style.top = ry + "px";
    requestAnimationFrame(loop);
  }
  loop();
  document.querySelectorAll("a, button, .product-card, .filter-btn, .sidebar-link").forEach(el => {
    el.addEventListener("mouseenter", () => { dot.style.transform = "translate(-50%,-50%) scale(2)"; ring.style.transform = "translate(-50%,-50%) scale(1.5)"; });
    el.addEventListener("mouseleave", () => { dot.style.transform = "translate(-50%,-50%) scale(1)"; ring.style.transform = "translate(-50%,-50%) scale(1)"; });
  });
}

// ── Sticky header ─────────────────────────────────────────────────────────────
function initStickyHeader() {
  const h = document.querySelector("header");
  if (!h) return;
  window.addEventListener("scroll", () => h.classList.toggle("scrolled", window.scrollY > 60));
}

// ── Format price ─────────────────────────────────────────────────────────────
function formatPrice(n) {
  return "₦" + Number(n).toLocaleString("en-NG");
}

// ── Run on load ───────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initCursor();
  initStickyHeader();
});
