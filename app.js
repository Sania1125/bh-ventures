const root = document.documentElement;
const theme = document.querySelector(".theme");
const menu = document.querySelector(".menu");
const nav = document.querySelector("#navigation");
const themeColor = document.querySelector('meta[name="theme-color"]');
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function setTheme(value) {
  root.dataset.theme = value;
  theme.textContent = value === "dark" ? "Light mode" : "Dark mode";
  themeColor.content = value === "dark" ? "#111d1b" : "#f6f0e5";
}

try {
  setTheme(localStorage.getItem("bh-theme") === "light" ? "light" : "dark");
} catch {
  setTheme("dark");
}
theme.hidden = false;
theme.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try {
    localStorage.setItem("bh-theme", next);
  } catch {
    // Theme switching still works in browsers that block storage.
  }
});

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
menu.hidden = false;
root.classList.add("has-js");
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

// Animate elements when they first enter the viewport. Content stays visible if JS fails.
if ("IntersectionObserver" in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrived");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.16 });
  document.querySelectorAll("[data-reveal]").forEach(element => observer.observe(element));
}

const form = document.querySelector("#contact-form");
const result = document.querySelector("#result");
const brief = document.querySelector("#brief");
const submit = document.querySelector("#send");
const status = document.querySelector("#status");
const service = form.elements.namedItem("service");
const note = document.querySelector("#form-note");
const emailLink = document.querySelector("#email-link");
const contact = window.BH_CONTACT ?? {};
let endpoint;

try {
  const url = new URL(contact.endpoint);
  if (url.protocol === "https:" && !url.username && !url.password) endpoint = url.href;
} catch {
  // With no provider configured, the form produces a downloadable brief.
}

if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email ?? "")) {
  emailLink.href = "mailto:" + contact.email;
  emailLink.textContent = contact.email;
  emailLink.hidden = false;
}
if (endpoint) {
  submit.textContent = "Request my consultation";
  note.textContent = "We’ll use your details to respond to this enquiry.";
}
form.hidden = false;

for (const link of document.querySelectorAll("[data-service]")) {
  link.addEventListener("click", () => {
    if (submit.disabled) return;
    service.value = link.dataset.service;
    clearResult();
  });
}

function clearResult() {
  result.hidden = true;
  brief.value = "";
  status.textContent = "";
}
form.addEventListener("input", clearResult);

function showBrief(data, message) {
  brief.value = [
    "B&H Ventures consultation brief",
    "Name: " + data.get("name"),
    "Work email: " + data.get("email"),
    ...(data.get("business") ? ["Business: " + data.get("business")] : []),
    "Service: " + data.get("service"),
    "",
    data.get("message")
  ].join("\n");
  result.hidden = false;
  brief.focus();
  status.textContent = message;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  clearResult();
  const data = new FormData(form);
  for (const [key, value] of data) data.set(key, value.trim());
  for (const key of ["name", "message"]) {
    if (data.get(key)) continue;
    const field = form.elements.namedItem(key);
    field.setCustomValidity("Enter a value before continuing.");
    field.reportValidity();
    field.addEventListener("input", () => field.setCustomValidity(""), { once: true });
    return;
  }
  if (!endpoint) {
    showBrief(data, "Your brief is ready. Download it to share separately.");
    return;
  }

  const controls = Array.from(form.elements);
  controls.forEach(control => { control.disabled = true; });
  form.setAttribute("aria-busy", "true");
  status.textContent = "Sending your enquiry…";
  try {
    const response = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("Form provider rejected the request.");
    form.reset();
    status.textContent = "Your consultation request was sent.";
  } catch {
    showBrief(data, "Delivery could not be confirmed. You can download your brief.");
  } finally {
    form.removeAttribute("aria-busy");
    controls.forEach(control => { control.disabled = false; });
  }
});

document.querySelector("#download").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([brief.value], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "BH-Ventures-Consultation-Brief.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
