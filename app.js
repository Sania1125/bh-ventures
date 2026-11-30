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

// Dispatch demo: all changes are local to the example.
const board = document.querySelector(".dispatch-board");
const filters = Array.from(board.querySelectorAll("[data-filter]"));
const routes = Array.from(board.querySelectorAll("[data-route]"));
const delayedRoute = document.querySelector("#delayed-route");
const delayedState = document.querySelector("#delayed-state");
const queue = document.querySelector("#queue-followup");
const empty = document.querySelector("#dispatch-empty");
const dispatchStatus = document.querySelector("#dispatch-status");
let activeFilter = "all";
let demoActions = 0;

function renderDispatch() {
  for (const filter of filters) {
    filter.setAttribute("aria-pressed", String(filter.dataset.filter === activeFilter));
  }
  for (const route of routes) {
    route.hidden = activeFilter !== "all" && route.dataset.route !== activeFilter;
  }
  empty.hidden = routes.some(route => !route.hidden);
}

for (const filter of filters) {
  filter.addEventListener("click", () => {
    if (filter.dataset.filter === activeFilter) return;
    activeFilter = filter.dataset.filter;
    demoActions += 1;
    dispatchStatus.textContent = "";
    renderDispatch();
  });
}
queue.addEventListener("click", () => {
  if (queue.hidden) return;
  demoActions += 1;
  delayedRoute.dataset.route = "followup";
  delayedState.textContent = "Follow-up queued";
  queue.hidden = true;
  renderDispatch();
  dispatchStatus.textContent = "RT-208 queued for follow-up in this demo. Actions completed: " + demoActions + ".";
  dispatchStatus.focus({ preventScroll: true });
});
document.querySelector("#dispatch-reset").addEventListener("click", () => {
  activeFilter = "all";
  demoActions = 0;
  delayedRoute.dataset.route = "attention";
  delayedState.textContent = "Needs attention";
  queue.hidden = false;
  renderDispatch();
  dispatchStatus.textContent = "Demo reset.";
});
board.hidden = false;

// Recommendations pair a starter service with an industry-specific example.
const sectorExamples = {
  "Retail": ["product ranges", "wholesale and product questions", "stock-update requests", "a small product range"],
  "Healthcare": ["clinic services", "general appointment requests", "public service enquiries", "eligible non-clinical products"],
  "Education": ["courses and admissions dates", "admissions enquiries", "course registration requests", "paid courses or materials"],
  "Restaurants": ["menus, hours and location", "reservation requests", "booking confirmations", "a takeaway menu"],
  "Real estate": ["listings and service areas", "viewing requests", "viewing confirmations", "a clearly priced non-property service"],
  "Logistics": ["delivery options and service routes", "delivery quote requests", "dispatch updates", "a standard delivery service"],
  "Manufacturing": ["capabilities and product ranges", "quote requests", "production status updates", "standard catalogue items"],
  "Other": ["your main products or services", "customer enquiries", "routine requests", "a focused first offer"]
};
const recommendations = {
  discovery: { index: 0, service: "Websites", title: "A website built around your main offer", action: "Build a focused page covering ", measure: "Enquiries that start from the new page." },
  enquiries: { index: 1, service: "Web apps", title: "An enquiry tracker with a clear next step", action: "Create one intake form and a shared queue for ", measure: "Share of enquiries with a recorded next action." },
  manual: { index: 2, service: "Automation", title: "One automated handoff", action: "Map and automate a repeatable step for ", measure: "Manual actions per completed request." },
  sales: { index: 3, service: "E-commerce", title: "A small first online storefront", action: "Design a catalogue and checkout for ", measure: "Completed orders as a share of checkout starts." }
};
const fitForm = document.querySelector("#fit-form");
const fitResult = document.querySelector("#fit-result");
const fitTitle = document.querySelector("#fit-title");
const fitDescription = document.querySelector("#fit-description");
const fitMeasure = document.querySelector("#fit-measure");
const messageField = form.elements.namedItem("message");
const scopeLink = document.querySelector("#use-scope");
let scope = null;

fitForm.hidden = false;
fitForm.addEventListener("input", () => {
  fitResult.hidden = true;
  scope = null;
});
fitForm.addEventListener("submit", event => {
  event.preventDefault();
  const answers = new FormData(fitForm);
  const industry = answers.get("industry");
  const match = recommendations[answers.get("problem")];
  if (!match || !Object.hasOwn(sectorExamples, industry)) return;
  const description = match.action + sectorExamples[industry][match.index] + ".";
  scope = { description, industry, service: match.service, title: match.title, measure: match.measure };
  fitTitle.textContent = scope.title;
  fitDescription.textContent = scope.description;
  fitMeasure.textContent = scope.measure;
  fitResult.hidden = false;
  fitTitle.focus({ preventScroll: true });
});
scopeLink.addEventListener("click", () => {
  if (!scope || submit.disabled) return;
  service.value = scope.service;
  const text = "Suggested scope (" + scope.industry + "): " + scope.description + "\nFirst measure: " + scope.measure;
  if (!messageField.value.includes(text)) {
    const next = [messageField.value.trim(), text].filter(Boolean).join("\n\n");
    if (next.length <= messageField.maxLength) {
      messageField.value = next;
    } else {
      status.textContent = "Your existing message is full. The service was selected. You can copy the suggested scope from the project-fit tool.";
      return;
    }
  }
  clearResult();
});
