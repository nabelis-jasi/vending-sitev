/* ==========================================================================
   Mutare Vending-Sites GIS — Enhanced Application Logic
   Features: improved filtering, smooth interactions, better UX
   ========================================================================== */

// ---------------------------------------------------------------------------
// 1. MAP INITIALISATION
// ---------------------------------------------------------------------------

const MUTARE_CENTER = [-18.9707, 32.6709];
const DEFAULT_ZOOM = 13;

const map = L.map("map", {
  center: MUTARE_CENTER,
  zoom: DEFAULT_ZOOM,
  zoomControl: false
});

L.control.zoom({ position: "topright" }).addTo(map);
L.control.scale({ position: "bottomleft", metric: true, imperial: false }).addTo(map);

// ---------------------------------------------------------------------------
// 2. BASEMAPS
// ---------------------------------------------------------------------------

const satelliteLayer = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    attribution: "Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics",
    maxZoom: 19
  }
);

const hybridImagery = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { attribution: "Imagery &copy; Esri", maxZoom: 19 }
);

const hybridLabels = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  { attribution: "Labels &copy; Esri", maxZoom: 19 }
);

const hybridLayer = L.layerGroup([hybridImagery, hybridLabels]);

const terrainLayer = L.tileLayer(
  "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
  {
    attribution: "Map data: &copy; OpenStreetMap contributors — Style: &copy; OpenTopoMap (CC-BY-SA)",
    maxZoom: 17,
    subdomains: "abc"
  }
);

hybridLayer.addTo(map);

const baseMaps = {
  "Hybrid (Imagery + Labels)": hybridLayer,
  "Satellite (Imagery only)": satelliteLayer,
  "Terrain (Topographic)": terrainLayer
};

// ---------------------------------------------------------------------------
// 3. VENDING POINTS LAYER
// ---------------------------------------------------------------------------

const vendingLayer = L.layerGroup().addTo(map);

const STATUS_COLORS = {
  "Active": "#e63946",
  "Under Notice": "#f4a261",
  "Removed": "#6c757d"
};

const STATUS_ICONS = {
  "Active": "fa-circle",
  "Under Notice": "fa-clock",
  "Removed": "fa-check"
};

let allSites = [];
let markerById = {};
let overlayMaps = {};
let layerControl = null;
let currentFilters = {
  search: '',
  category: 'all',
  status: 'all'
};

// ---------------------------------------------------------------------------
// 4. CREATE MARKER
// ---------------------------------------------------------------------------

function createMarker(site) {
  const color = STATUS_COLORS[site.status] || "#333333";

  const marker = L.circleMarker([site.latitude, site.longitude], {
    radius: 8,
    fillColor: color,
    color: "#1f2724",
    weight: 1.2,
    opacity: 0.9,
    fillOpacity: 0.85,
    className: 'vending-marker'
  });

  const popupHtml = `
    <div class="popup-title">${escapeHtml(site.site_name)}</div>
    <div class="popup-row"><strong>ID</strong> ${escapeHtml(site.site_id)}</div>
    <div class="popup-row"><strong>Category</strong> ${escapeHtml(site.vending_category)}</div>
    <div class="popup-row"><strong>Observed</strong> ${escapeHtml(site.observation_date)}</div>
    <div class="popup-row"><strong>Location</strong> ${escapeHtml(site.location_description)}</div>
    <div class="popup-row"><strong>Status</strong> <span class="status-pill" style="background:${color};">${escapeHtml(site.status)}</span></div>
  `;

  marker.bindPopup(popupHtml);

  // Add hover effect
  marker.on('mouseover', function() {
    this.setStyle({ radius: 12, weight: 2 });
  });

  marker.on('mouseout', function() {
    this.setStyle({ radius: 8, weight: 1.2 });
  });

  return marker;
}

function escapeHtml(str) {
  if (str === undefined || str === null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------------------
// 5. LOAD DATA
// ---------------------------------------------------------------------------

const resultsCountEl = document.getElementById("resultsCount");
const headerTotalEl = document.getElementById("headerTotal");

fetch("data.json")
  .then((response) => {
    if (!response.ok) throw new Error(`Failed to load data.json (HTTP ${response.status})`);
    return response.json();
  })
  .then((data) => {
    allSites = data.sites || [];
    initialiseMarkers(allSites);
    populateFilterOptions(allSites);
    updateDashboardStats(allSites);
    fitMapToPoints(allSites);
    setupLayerControl();
    applyFilters();
    resultsCountEl.innerHTML = `<i class="fas fa-map-pin"></i> Showing ${allSites.length} of ${allSites.length} sites`;
    headerTotalEl.textContent = allSites.length;
  })
  .catch((err) => {
    console.error(err);
    resultsCountEl.innerHTML = `<i class="fas fa-exclamation-triangle"></i> Error loading data — see console`;
  });

function initialiseMarkers(sites) {
  sites.forEach((site) => {
    const marker = createMarker(site);
    marker.addTo(vendingLayer);
    markerById[site.site_id] = { marker, site };
  });
}

function fitMapToPoints(sites) {
  if (!sites.length) return;
  const bounds = L.latLngBounds(sites.map((s) => [s.latitude, s.longitude]));
  map.fitBounds(bounds, { padding: [50, 50] });
}

function setupLayerControl() {
  overlayMaps = { "Vending Sites": vendingLayer };
  layerControl = L.control.layers(baseMaps, overlayMaps, { collapsed: false }).addTo(map);
}

// ---------------------------------------------------------------------------
// 6. DASHBOARD — STATS
// ---------------------------------------------------------------------------

function updateDashboardStats(sites) {
  // Total
  document.getElementById("totalSites").textContent = sites.length;

  // Status counts
  const statusCounts = { "Active": 0, "Under Notice": 0, "Removed": 0 };
  sites.forEach(s => {
    if (statusCounts[s.status] !== undefined) statusCounts[s.status]++;
  });

  document.getElementById("activeCount").textContent = statusCounts["Active"] || 0;
  document.getElementById("noticeCount").textContent = statusCounts["Under Notice"] || 0;
  document.getElementById("removedCount").textContent = statusCounts["Removed"] || 0;

  // Category breakdown
  const counts = {};
  sites.forEach((s) => {
    counts[s.vending_category] = (counts[s.vending_category] || 0) + 1;
  });

  const container = document.getElementById("categoryStats");
  container.innerHTML = "";

  const sortedCategories = Object.keys(counts).sort();

  if (sortedCategories.length === 0) {
    container.innerHTML = `<div class="category-row"><span style="color: var(--color-text-muted);">No categories</span></div>`;
    return;
  }

  sortedCategories.forEach((category) => {
    const row = document.createElement("div");
    row.className = "category-row";
    row.innerHTML = `<span>${escapeHtml(category)}</span><span class="count">${counts[category]}</span>`;
    container.appendChild(row);
  });
}

// ---------------------------------------------------------------------------
// 7. FILTER DROPDOWNS
// ---------------------------------------------------------------------------

function populateFilterOptions(sites) {
  const categories = [...new Set(sites.map((s) => s.vending_category))].sort();
  const statuses = [...new Set(sites.map((s) => s.status))].sort();

  const categorySelect = document.getElementById("categoryFilter");
  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    categorySelect.appendChild(opt);
  });

  const statusSelect = document.getElementById("statusFilter");
  statuses.forEach((st) => {
    const opt = document.createElement("option");
    opt.value = st;
    opt.textContent = st;
    statusSelect.appendChild(opt);
  });
}

// ---------------------------------------------------------------------------
// 8. SEARCH + FILTER LOGIC
// ---------------------------------------------------------------------------

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const resetBtn = document.getElementById("resetFilters");
const togglePointsCheckbox = document.getElementById("toggleVendingPoints");
const clearSearchBtn = document.getElementById("clearSearch");

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const status = statusFilter.value;

  currentFilters = { search: query, category, status };

  let visibleCount = 0;

  Object.values(markerById).forEach(({ marker, site }) => {
    const matchesQuery =
      query === "" ||
      site.site_id.toLowerCase().includes(query) ||
      site.site_name.toLowerCase().includes(query) ||
      site.location_description.toLowerCase().includes(query);

    const matchesCategory = category === "all" || site.vending_category === category;
    const matchesStatus = status === "all" || site.status === status;

    const shouldShow = matchesQuery && matchesCategory && matchesStatus;

    if (shouldShow) {
      if (!vendingLayer.hasLayer(marker)) marker.addTo(vendingLayer);
      visibleCount++;
    } else {
      if (vendingLayer.hasLayer(marker)) vendingLayer.removeLayer(marker);
    }
  });

  const total = allSites.length;
  const resultText = visibleCount === total
    ? `<i class="fas fa-map-pin"></i> Showing all ${total} sites`
    : `<i class="fas fa-filter"></i> Showing ${visibleCount} of ${total} sites`;

  resultsCountEl.innerHTML = resultText;
  headerTotalEl.textContent = visibleCount;

  // Show/hide clear search button
  clearSearchBtn.classList.toggle('visible', query.length > 0);
}

// Debounced search for performance
let searchTimeout;

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(applyFilters, 150);
});

categoryFilter.addEventListener("change", applyFilters);
statusFilter.addEventListener("change", applyFilters);

// Clear search
clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  clearSearchBtn.classList.remove('visible');
  applyFilters();
  searchInput.focus();
});

// Reset all filters
resetBtn.addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  statusFilter.value = "all";
  clearSearchBtn.classList.remove('visible');
  togglePointsCheckbox.checked = true;

  if (!map.hasLayer(vendingLayer)) {
    map.addLayer(vendingLayer);
  }

  applyFilters();
});

// Toggle vending points layer
togglePointsCheckbox.addEventListener("change", () => {
  if (togglePointsCheckbox.checked) {
    map.addLayer(vendingLayer);
    applyFilters();
  } else {
    map.removeLayer(vendingLayer);
    resultsCountEl.innerHTML = `<i class="fas fa-eye-slash"></i> Points hidden`;
  }
});

// Keyboard shortcut: Escape to clear search
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.activeElement === searchInput) {
    clearSearchBtn.click();
  }
});

// ---------------------------------------------------------------------------
// 9. SIDEBAR TOGGLE
// ---------------------------------------------------------------------------

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");

sidebarToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  sidebarToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  sidebarToggle.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
});

// Close sidebar on outside click (mobile)
document.addEventListener("click", (e) => {
  if (window.innerWidth <= 860) {
    const isSidebar = sidebar.contains(e.target);
    const isToggle = sidebarToggle.contains(e.target);

    if (!isSidebar && !isToggle && sidebar.classList.contains("open")) {
      sidebar.classList.remove("open");
      sidebarToggle.setAttribute("aria-expanded", "false");
      sidebarToggle.innerHTML = '<i class="fas fa-bars"></i>';
    }
  }
});

// ---------------------------------------------------------------------------
// 10. BANNER CLOSE
// ---------------------------------------------------------------------------

const bannerClose = document.getElementById("bannerClose");
const sampleBanner = document.getElementById("sampleBanner");

bannerClose.addEventListener("click", () => {
  sampleBanner.style.display = "none";
  // Recalculate app-body height
  document.querySelector(".app-body").style.height =
    `calc(100% - ${document.querySelector(".app-header").offsetHeight}px)`;
});

// ---------------------------------------------------------------------------
// 11. RESPONSIVE RESIZE HANDLER
// ---------------------------------------------------------------------------

let resizeTimeout;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(() => {
    map.invalidateSize();
  }, 200);
});

// ---------------------------------------------------------------------------
// 12. EXPOSE FOR DEBUGGING (optional)
// ---------------------------------------------------------------------------

if (window.DEV) {
  window.__map = map;
  window.__sites = allSites;
  window.__markers = markerById;
}
