/**
 * OMNIRACE — Toast notification utility
 * Usage: toast("✅", "Title", "Body message")
 */
export function toast(icon, title, body, duration = 3500) {
  const container = document.getElementById("toast");
  if (!container) return;

  const el = document.createElement("div");
  el.className = "toast-item";
  el.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div>
      <div class="toast-title">${title}</div>
      ${body ? `<div class="toast-body">${body}</div>` : ""}
    </div>
  `;

  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));

  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 400);
  }, duration);
}
