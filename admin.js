/* =========================================================
   freeall admin — dashboard behaviour
   ========================================================= */

const DEFAULT_AD = {
  enabled: true,
  duration: 5,
  label: "Sponsored",
  headline: "Your next favorite app is one short break away.",
  body: "This ad keeps freeall free for everyone. No sign-up, no tricks — just good apps.",
  ctaText: "Explore F-Droid",
  ctaUrl: "https://f-droid.org/",
  imageUrl: "",
  accent: "#d7ff64"
};

const DEFAULT_CATEGORIES = [
  "Essentials",
  "Privacy",
  "Media",
  "Tools",
  "Navigation",
  "Communication",
  "Personalization"
];

const state = {
  catalog: null,
  dirty: false,
  tab: "apps",
  search: "",
  editingId: null,
  saving: false,
  syncingAd: false,
  toastTimer: null,
  drawerFocus: null
};

const $ = (id) => document.getElementById(id);

const elements = {
  topbar: $("adminTopbar"),
  loginView: $("loginView"),
  dashboard: $("dashboard"),
  loginForm: $("loginForm"),
  password: $("adminPassword"),
  loginError: $("loginError"),
  loginSubmit: $("loginSubmit"),
  revealPassword: $("revealPassword"),
  logoutBtn: $("logoutBtn"),
  saveBtn: $("saveBtn"),
  saveState: $("saveState"),
  statsGrid: $("statsGrid"),
  statApps: $("statApps"),
  statCategories: $("statCategories"),
  statFeatured: $("statFeatured"),
  statAd: $("statAd"),
  statAdNote: $("statAdNote"),
  appsTabCount: $("appsTabCount"),
  adminSearch: $("adminSearch"),
  adminApps: $("adminApps"),
  adminEmpty: $("adminEmpty"),
  adminEmptyText: $("adminEmptyText"),
  addAppBtn: $("addAppBtn"),
  emptyAddBtn: $("emptyAddBtn"),
  panels: {
    apps: $("appsPanel"),
    ad: $("adPanel"),
    backup: $("backupPanel")
  },
  categoryOptions: $("categoryOptions"),
  catalogUpdated: $("catalogUpdated"),
  adEnabled: $("adEnabled"),
  adDuration: $("adDuration"),
  adLabel: $("adLabel"),
  adHeadline: $("adHeadline"),
  adBody: $("adBody"),
  adCtaText: $("adCtaText"),
  adCtaUrl: $("adCtaUrl"),
  adImageUrl: $("adImageUrl"),
  adAccent: $("adAccent"),
  adAccentValue: $("adAccentValue"),
  adPreview: $("adPreview"),
  adPreviewBg: $("adPreviewBg"),
  adPreviewLabel: $("adPreviewLabel"),
  adPreviewHeadline: $("adPreviewHeadline"),
  adPreviewBody: $("adPreviewBody"),
  adPreviewCta: $("adPreviewCta"),
  adPreviewStatus: $("adPreviewStatus"),
  adPreviewTimer: document.querySelector(".ad-preview-timer"),
  adPreviewProgress: $("adPreviewProgress"),
  exportBtn: $("exportBtn"),
  importInput: $("importInput"),
  backupHint: $("backupHint"),
  backupApps: $("backupApps"),
  backupCategories: $("backupCategories"),
  backupFeatured: $("backupFeatured"),
  backupUpdated: $("backupUpdated"),
  drawerLayer: $("drawerLayer"),
  drawerTitle: $("drawerTitle"),
  drawerKicker: $("drawerKicker"),
  appForm: $("appForm"),
  formError: $("formError"),
  formId: $("formId"),
  formName: $("formName"),
  formDeveloper: $("formDeveloper"),
  formCategory: $("formCategory"),
  formUrl: $("formUrl"),
  formTagline: $("formTagline"),
  formDescription: $("formDescription"),
  formRating: $("formRating"),
  formDownloads: $("formDownloads"),
  formSize: $("formSize"),
  formVersion: $("formVersion"),
  formLicense: $("formLicense"),
  formUpdated: $("formUpdated"),
  formIcon: $("formIcon"),
  formColor1: $("formColor1"),
  formColor2: $("formColor2"),
  colorPreview: $("colorPreview"),
  formFeatures: $("formFeatures"),
  formTags: $("formTags"),
  formFeatured: $("formFeatured"),
  formSubmit: $("formSubmit"),
  toast: $("adminToast")
};

/* Helpers ------------------------------------------------------- */

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function slugify(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function initials(name) {
  return String(name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function textOnColor(hex) {
  const raw = String(hex || "#1e88e5").replace("#", "");
  const full = raw.length === 3 ? raw.split("").map((char) => char + char).join("") : raw.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return ((r * 299 + g * 587 + b * 114) / 1000) >= 155 ? "#090a0c" : "#ffffff";
}

function formatHost(url) {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname}${parsed.pathname === "/" ? "" : parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url || "No link";
  }
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function todayStamp() {
  const date = new Date();
  return Number(`${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`);
}

function currentMonth() {
  return new Date().toLocaleString("en", { month: "short", year: "numeric" });
}

function uniqueId(name, existingId = null) {
  const base = slugify(name) || "app";
  if (existingId) return existingId;
  const ids = new Set(state.catalog.apps.map((app) => app.id));
  if (!ids.has(base)) return base;
  let counter = 2;
  while (ids.has(`${base}-${counter}`)) counter += 1;
  return `${base}-${counter}`;
}

function withDefaults(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const rawAd = source.settings && source.settings.ad ? source.settings.ad : {};
  return {
    version: 1,
    updatedAt: source.updatedAt || "",
    settings: {
      siteName: source.settings && source.settings.siteName ? source.settings.siteName : "freeall",
      ad: {
        ...DEFAULT_AD,
        ...rawAd,
        duration: Math.max(1, Math.min(30, Number(rawAd.duration) || DEFAULT_AD.duration)),
        enabled: rawAd.enabled !== false
      }
    },
    apps: Array.isArray(source.apps) ? source.apps.map((app) => ({ ...app })) : []
  };
}

function categoryList() {
  const values = new Set(DEFAULT_CATEGORIES);
  state.catalog.apps.forEach((app) => {
    if (app.category) values.add(app.category);
  });
  return [...values].sort((a, b) => a.localeCompare(b));
}

function toast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.toggle("is-error", isError);
  elements.toast.classList.add("is-visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3200);
}

function setSaveState(kind, text) {
  elements.saveState.classList.remove("is-dirty", "is-saving");
  if (kind === "dirty") elements.saveState.classList.add("is-dirty");
  if (kind === "saving") elements.saveState.classList.add("is-saving");
  elements.saveState.innerHTML = `<span class="save-dot" aria-hidden="true"></span>${escapeHtml(text)}`;
}

function setDirty(value) {
  state.dirty = value;
  elements.saveBtn.disabled = !value || state.saving;
  setSaveState(value ? "dirty" : "saved", value ? "Unsaved changes" : "All changes saved");
}

function handleAuthFailure() {
  showLogin();
  toast("Session expired. Please sign in again.", true);
}

/* API ----------------------------------------------------------- */

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    }
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data && data.error ? data.error : `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return data;
}

/* Auth / boot --------------------------------------------------- */

async function boot() {
  bindEvents();
  try {
    const session = await api("/api/admin/session");
    if (session.authenticated) {
      await enterDashboard();
    } else {
      showLogin();
    }
  } catch (error) {
    showLogin();
    elements.loginError.textContent = "Could not reach the admin server. Start it with: node server.js";
  }
}

function showLogin() {
  elements.loginView.hidden = false;
  elements.dashboard.hidden = true;
  elements.topbar.hidden = true;
  elements.loginError.textContent = "";
  elements.loginSubmit.disabled = false;
  elements.loginSubmit.querySelector("span").textContent = "Open dashboard";
  window.setTimeout(() => elements.password.focus({ preventScroll: true }), 100);
}

async function enterDashboard() {
  const data = await api("/api/admin/catalog");
  state.catalog = withDefaults(data);
  state.dirty = false;
  state.saving = false;
  elements.loginView.hidden = true;
  elements.dashboard.hidden = false;
  elements.topbar.hidden = false;
  elements.appForm.reset();
  fillAdForm();
  renderAll();
  setDirty(false);
}

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  elements.loginError.textContent = "";
  elements.loginSubmit.disabled = true;
  elements.loginSubmit.querySelector("span").textContent = "Checking…";

  try {
    await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: elements.password.value })
    });
    elements.password.value = "";
    await enterDashboard();
    toast("Welcome back. You're in control.");
  } catch (error) {
    elements.loginError.textContent = error.message;
    elements.password.focus();
  } finally {
    elements.loginSubmit.disabled = false;
    elements.loginSubmit.querySelector("span").textContent = "Open dashboard";
  }
});

elements.revealPassword.addEventListener("click", () => {
  const showing = elements.password.type === "text";
  elements.password.type = showing ? "password" : "text";
  elements.revealPassword.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  elements.password.focus();
});

elements.logoutBtn.addEventListener("click", async () => {
  if (state.dirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
  try {
    await api("/api/admin/logout", { method: "POST" });
  } catch {
    // Clear the local view even if the session already expired.
  }
  state.catalog = null;
  state.dirty = false;
  state.search = "";
  elements.adminSearch.value = "";
  showLogin();
  toast("Logged out safely.");
});

/* Rendering ----------------------------------------------------- */

function renderAll() {
  renderStats();
  renderCategoryOptions();
  renderAppRows();
  renderBackup();
  updateAdPreview();
  if (elements.catalogUpdated) {
    const updated = state.catalog.updatedAt ? formatDate(state.catalog.updatedAt) : "Live catalogue";
    elements.catalogUpdated.textContent = updated;
    elements.catalogUpdated.title = "Open the public site";
  }
}

function renderStats() {
  const apps = state.catalog.apps;
  const categories = new Set(apps.map((app) => app.category).filter(Boolean));
  const featured = apps.filter((app) => app.featured).length;
  const ad = state.catalog.settings.ad;

  elements.statApps.textContent = apps.length;
  elements.statCategories.textContent = categories.size;
  elements.statFeatured.textContent = featured;
  elements.statAd.textContent = ad.enabled ? `${ad.duration}s` : "Off";
  elements.statAdNote.textContent = ad.enabled ? "enabled on downloads" : "downloads open instantly";
  elements.appsTabCount.textContent = apps.length;
}

function renderCategoryOptions() {
  elements.categoryOptions.innerHTML = categoryList()
    .map((category) => `<option value="${escapeHtml(category)}"></option>`)
    .join("");
}

function matchingApps() {
  const query = state.search.trim().toLowerCase();
  if (!query) return state.catalog.apps;
  return state.catalog.apps.filter((app) => {
    return [app.name, app.developer, app.category, app.url, app.tagline]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });
}

function renderAppRows() {
  const apps = matchingApps();
  elements.adminEmpty.hidden = apps.length !== 0;
  elements.adminApps.hidden = apps.length === 0;
  elements.adminEmptyText.textContent = state.catalog.apps.length === 0
    ? "Add your first app to get the catalogue started."
    : "No apps match that search. Try a different name or category.";

  elements.adminApps.innerHTML = apps.map((app) => {
    const tint = textOnColor(app.color1);
    return `
      <article class="app-row" data-row-id="${escapeHtml(app.id)}">
        <div class="app-main">
          <span class="app-letter" style="background:linear-gradient(145deg,${escapeHtml(app.color1)},${escapeHtml(app.color2)});color:${tint}">${escapeHtml(initials(app.name))}</span>
          <span class="app-main-copy">
            <strong>${escapeHtml(app.name)}</strong>
            <small>${escapeHtml(app.developer || "Independent developer")}</small>
          </span>
        </div>
        <span class="category-pill">${escapeHtml(app.category || "Uncategorised")}</span>
        <span class="app-url" title="${escapeHtml(app.url)}">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M8.5 11.5 11.5 8.5M7 14l-1 1a3.5 3.5 0 0 1-5-5l2.5-2.5a3.5 3.5 0 0 1 5 0M13 6l1-1a3.5 3.5 0 0 1 5 5l-2.5 2.5a3.5 3.5 0 0 1-5 0" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
          <span>${escapeHtml(formatHost(app.url))}</span>
        </span>
        <span class="status-pill${app.featured ? " featured" : ""}">${app.featured ? "Featured" : "Live"}</span>
        <span class="row-actions">
          <button class="icon-btn" type="button" data-edit="${escapeHtml(app.id)}" aria-label="Edit ${escapeHtml(app.name)}">
            <svg viewBox="0 0 20 20" fill="none"><path d="m4 16 1-4L13.5 3.5a2.1 2.1 0 0 1 3 3L8 15l-4 1Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m12 5 3 3" stroke="currentColor" stroke-width="1.5"/></svg>
          </button>
          <button class="icon-btn danger" type="button" data-delete="${escapeHtml(app.id)}" aria-label="Delete ${escapeHtml(app.name)}">
            <svg viewBox="0 0 20 20" fill="none"><path d="M4 6h12M8 6V4h4v2M6 6l.7 10h6.6L14 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </span>
      </article>
    `;
  }).join("");
}

function renderBackup() {
  const apps = state.catalog.apps;
  const categories = new Set(apps.map((app) => app.category).filter(Boolean));
  elements.backupApps.textContent = apps.length;
  elements.backupCategories.textContent = categories.size;
  elements.backupFeatured.textContent = apps.filter((app) => app.featured).length;
  elements.backupUpdated.textContent = state.catalog.updatedAt ? formatDate(state.catalog.updatedAt) : "Not saved yet";
}

/* Tabs ---------------------------------------------------------- */

function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll(".panel-tab").forEach((button) => {
    const active = button.dataset.tab === tab;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  Object.entries(elements.panels).forEach(([key, panel]) => {
    panel.hidden = key !== tab;
  });
}

/* App drawer ---------------------------------------------------- */

function openDrawer(app = null) {
  state.editingId = app ? app.id : null;
  state.drawerFocus = document.activeElement;
  elements.appForm.reset();
  elements.formError.textContent = "";
  elements.drawerKicker.textContent = app ? "Edit entry" : "New entry";
  elements.drawerTitle.textContent = app ? "Edit app" : "Add an app";
  elements.formSubmit.textContent = app ? "Save changes" : "Add app";

  if (app) {
    elements.formId.value = app.id;
    elements.formName.value = app.name || "";
    elements.formDeveloper.value = app.developer || "";
    elements.formCategory.value = app.category || "";
    elements.formUrl.value = app.url || "";
    elements.formTagline.value = app.tagline || "";
    elements.formDescription.value = app.description || "";
    elements.formRating.value = app.rating ?? 4.5;
    elements.formDownloads.value = app.downloads || "";
    elements.formSize.value = app.size || "";
    elements.formVersion.value = app.version || "";
    elements.formLicense.value = app.license || "";
    elements.formUpdated.value = app.updated || "";
    elements.formIcon.value = app.icon || "package";
    elements.formColor1.value = app.color1 || "#1e88e5";
    elements.formColor2.value = app.color2 || "#5bb8ff";
    elements.formFeatures.value = Array.isArray(app.features) ? app.features.join("\n") : "";
    elements.formTags.value = Array.isArray(app.tags) ? app.tags.join(", ") : "";
    elements.formFeatured.checked = Boolean(app.featured);
  } else {
    elements.formId.value = "";
    elements.formRating.value = 4.5;
    elements.formDownloads.value = "1M+";
    elements.formSize.value = "—";
    elements.formVersion.value = "1.0";
    elements.formLicense.value = "Open source";
    elements.formUpdated.value = currentMonth();
    elements.formIcon.value = "package";
    elements.formColor1.value = "#1e88e5";
    elements.formColor2.value = "#5bb8ff";
    elements.formFeatured.checked = false;
  }

  updateColorPreview();
  elements.drawerLayer.classList.add("is-open");
  elements.drawerLayer.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  window.setTimeout(() => elements.formName.focus({ preventScroll: true }), 120);
}

function closeDrawer() {
  elements.drawerLayer.classList.remove("is-open");
  elements.drawerLayer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-locked");
  if (state.drawerFocus && typeof state.drawerFocus.focus === "function") {
    state.drawerFocus.focus({ preventScroll: true });
  }
}

function updateColorPreview() {
  elements.colorPreview.style.background = `linear-gradient(145deg, ${elements.formColor1.value}, ${elements.formColor2.value})`;
}

function parseList(value, separator) {
  return String(value || "")
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

function submitAppForm(event) {
  event.preventDefault();
  elements.formError.textContent = "";

  const name = elements.formName.value.trim();
  const url = elements.formUrl.value.trim();
  const category = elements.formCategory.value.trim() || "Tools";

  if (!name) {
    elements.formError.textContent = "App name is required.";
    elements.formName.focus();
    return;
  }

  let parsedUrl;
  try {
    parsedUrl = new URL(url);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error("protocol");
  } catch {
    elements.formError.textContent = "Enter a valid official http(s) download URL.";
    elements.formUrl.focus();
    return;
  }

  const existing = state.editingId
    ? state.catalog.apps.find((app) => app.id === state.editingId)
    : null;

  const app = {
    id: uniqueId(name, state.editingId),
    name,
    developer: elements.formDeveloper.value.trim() || "Independent developer",
    category,
    categoryKey: slugify(category) || "tools",
    tagline: elements.formTagline.value.trim(),
    description: elements.formDescription.value.trim(),
    rating: Math.max(0, Math.min(5, Number(elements.formRating.value) || 0)),
    downloads: elements.formDownloads.value.trim() || "—",
    size: elements.formSize.value.trim() || "—",
    version: elements.formVersion.value.trim() || "1.0",
    license: elements.formLicense.value.trim() || "Open source",
    updated: elements.formUpdated.value.trim() || currentMonth(),
    color1: elements.formColor1.value,
    color2: elements.formColor2.value,
    icon: elements.formIcon.value,
    featured: elements.formFeatured.checked,
    added: existing ? existing.added : todayStamp(),
    features: parseList(elements.formFeatures.value, "\n").slice(0, 10),
    tags: parseList(elements.formTags.value, ",").slice(0, 10),
    url: parsedUrl.toString()
  };

  if (existing) {
    const index = state.catalog.apps.findIndex((item) => item.id === existing.id);
    state.catalog.apps[index] = app;
  } else {
    state.catalog.apps.unshift(app);
  }

  state.editingId = null;
  closeDrawer();
  setDirty(true);
  renderAll();
  switchTab("apps");
  toast(existing ? `${name} updated. Save to publish.` : `${name} added. Save to publish.`);
}

function editApp(id) {
  const app = state.catalog.apps.find((item) => item.id === id);
  if (!app) return;
  openDrawer(app);
}

function deleteApp(id) {
  const app = state.catalog.apps.find((item) => item.id === id);
  if (!app) return;
  if (!window.confirm(`Remove "${app.name}" from the catalogue?\n\nThis only takes effect after you save changes.`)) return;
  state.catalog.apps = state.catalog.apps.filter((item) => item.id !== id);
  setDirty(true);
  renderAll();
  toast(`${app.name} removed. Save to publish.`);
}

/* Ad settings --------------------------------------------------- */

function fillAdForm() {
  const ad = state.catalog.settings.ad;
  state.syncingAd = true;
  elements.adEnabled.checked = ad.enabled;
  elements.adDuration.value = ad.duration;
  elements.adLabel.value = ad.label;
  elements.adHeadline.value = ad.headline;
  elements.adBody.value = ad.body;
  elements.adCtaText.value = ad.ctaText;
  elements.adCtaUrl.value = ad.ctaUrl;
  elements.adImageUrl.value = ad.imageUrl || "";
  elements.adAccent.value = ad.accent;
  elements.adAccentValue.textContent = ad.accent;
  state.syncingAd = false;
  updateAdPreview();
}

function readAdForm() {
  const duration = Math.max(1, Math.min(30, Math.round(Number(elements.adDuration.value) || 5)));
  const ad = state.catalog.settings.ad;

  ad.enabled = elements.adEnabled.checked;
  ad.duration = duration;
  ad.label = elements.adLabel.value.trim() || DEFAULT_AD.label;
  ad.headline = elements.adHeadline.value.trim() || DEFAULT_AD.headline;
  ad.body = elements.adBody.value.trim() || DEFAULT_AD.body;
  ad.ctaText = elements.adCtaText.value.trim() || DEFAULT_AD.ctaText;
  ad.ctaUrl = elements.adCtaUrl.value.trim() || DEFAULT_AD.ctaUrl;
  ad.imageUrl = elements.adImageUrl.value.trim();
  ad.accent = elements.adAccent.value || DEFAULT_AD.accent;

  elements.adAccentValue.textContent = ad.accent;
  setDirty(true);
  renderStats();
  updateAdPreview();
}

function updateAdPreview() {
  if (!state.catalog) return;
  const ad = state.catalog.settings.ad;
  elements.adPreviewLabel.textContent = ad.label || "Sponsored";
  elements.adPreviewHeadline.textContent = ad.headline || DEFAULT_AD.headline;
  elements.adPreviewBody.textContent = ad.body || DEFAULT_AD.body;
  elements.adPreviewCta.textContent = ad.ctaText || DEFAULT_AD.ctaText;
  elements.adPreviewStatus.textContent = ad.enabled ? `Download unlocks in ${ad.duration}s` : "Ad gate is off";
  if (elements.adPreviewTimer) elements.adPreviewTimer.textContent = `${ad.duration}s`;
  elements.adAccentValue.textContent = ad.accent;
  elements.adPreview.style.setProperty("--lime", ad.accent);
  elements.adPreviewBg.style.background = `radial-gradient(circle at 85% 0%, ${ad.accent}, transparent 60%), #101510`;
  elements.adPreviewProgress.style.width = "38%";
  elements.adPreviewProgress.style.background = ad.accent;

  if (ad.imageUrl) {
    elements.adPreview.querySelector(".ad-preview-media").style.backgroundImage = `linear-gradient(rgba(10,12,15,.35), rgba(10,12,15,.7)), url("${ad.imageUrl.replace(/"/g, "%22")}")`;
    elements.adPreview.querySelector(".ad-preview-media").style.backgroundSize = "cover";
    elements.adPreview.querySelector(".ad-preview-media").style.backgroundPosition = "center";
  } else {
    const media = elements.adPreview.querySelector(".ad-preview-media");
    media.style.backgroundImage = "";
    media.style.backgroundSize = "";
    media.style.backgroundPosition = "";
  }
}

/* Save ---------------------------------------------------------- */

async function saveCatalog() {
  if (!state.catalog || !state.dirty || state.saving) return;
  state.saving = true;
  elements.saveBtn.disabled = true;
  setSaveState("saving", "Saving changes…");

  try {
    const result = await api("/api/admin/catalog", {
      method: "PUT",
      body: JSON.stringify(state.catalog)
    });
    state.catalog = withDefaults(result.catalog);
    state.saving = false;
    state.dirty = false;
    fillAdForm();
    renderAll();
    setDirty(false);
    toast("Catalogue saved. The public site is updated.");
  } catch (error) {
    state.saving = false;
    setDirty(true);
    if (error.status === 401) {
      handleAuthFailure();
    } else {
      toast(error.message, true);
    }
  }
}

/* Backup -------------------------------------------------------- */

function exportCatalog() {
  if (!state.catalog) return;
  const payload = {
    ...state.catalog,
    exportedAt: new Date().toISOString()
  };
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `freeall-catalog-${stamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
  toast("Catalogue exported.");
}

async function importCatalog(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.apps)) {
      throw new Error("That file does not contain an apps array.");
    }
    if (!window.confirm(`Import ${parsed.apps.length} apps and replace the current catalogue in this dashboard?\n\nYou still need to press "Save changes" to publish it.`)) {
      elements.importInput.value = "";
      return;
    }
    state.catalog = withDefaults(parsed);
    setDirty(true);
    fillAdForm();
    renderAll();
    elements.backupHint.textContent = `Imported ${parsed.apps.length} apps. Press "Save changes" to publish.`;
    toast("Backup imported. Save changes to publish.");
  } catch (error) {
    toast(error.message || "Could not import that file.", true);
    elements.backupHint.textContent = "Import failed. Make sure it is a freeall JSON export.";
  } finally {
    elements.importInput.value = "";
  }
}

/* Events -------------------------------------------------------- */

function bindEvents() {
  document.querySelectorAll(".panel-tab").forEach((button) => {
    button.addEventListener("click", () => switchTab(button.dataset.tab));
  });

  elements.adminSearch.addEventListener("input", (event) => {
    state.search = event.target.value;
    renderAppRows();
  });

  elements.addAppBtn.addEventListener("click", () => openDrawer());
  elements.emptyAddBtn.addEventListener("click", () => openDrawer());

  elements.adminApps.addEventListener("click", (event) => {
    const edit = event.target.closest("[data-edit]");
    if (edit) {
      editApp(edit.dataset.edit);
      return;
    }
    const remove = event.target.closest("[data-delete]");
    if (remove) deleteApp(remove.dataset.delete);
  });

  elements.drawerLayer.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-drawer]")) closeDrawer();
  });

  elements.appForm.addEventListener("submit", submitAppForm);

  [elements.formColor1, elements.formColor2].forEach((input) => {
    input.addEventListener("input", updateColorPreview);
  });

  elements.saveBtn.addEventListener("click", saveCatalog);

  [elements.adDuration, elements.adLabel, elements.adHeadline, elements.adBody, elements.adCtaText, elements.adCtaUrl, elements.adImageUrl, elements.adAccent, elements.adEnabled].forEach((input) => {
    input.addEventListener("input", () => {
      if (state.syncingAd) return;
      readAdForm();
    });
    if (input.type === "checkbox") {
      input.addEventListener("change", () => {
        if (state.syncingAd) return;
        readAdForm();
      });
    }
  });

  elements.exportBtn.addEventListener("click", exportCatalog);
  elements.importInput.addEventListener("change", (event) => importCatalog(event.target.files[0]));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (elements.drawerLayer.classList.contains("is-open")) {
        closeDrawer();
        return;
      }
      if (elements.loginView.hidden === false) return;
    }

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      if (!elements.dashboard.hidden) {
        event.preventDefault();
        saveCatalog();
      }
    }
  });

  window.addEventListener("beforeunload", (event) => {
    if (!state.dirty) return;
    event.preventDefault();
    event.returnValue = "";
  });

  // Keep focus inside the drawer when it is open.
  elements.drawerLayer.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !elements.drawerLayer.classList.contains("is-open")) return;
    const focusables = elements.drawerLayer.querySelectorAll('button, input, select, textarea, a[href]');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

boot();
