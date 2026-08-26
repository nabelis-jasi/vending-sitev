/* ==========================================================================
   Mutare Vending-Sites GIS — Application Logic
   --------------------------------------------------------------------------
   This script:
     1. Initialises a Leaflet map centred on Mutare, Zimbabwe.
     2. Loads three public/legal basemaps (Hybrid, Satellite, Terrain).
     3. Fetches SAMPLE point data from data.json.
     4. Renders points as markers colour-coded by status.
     5. Wires up search, category filter, status filter, and layer toggle.
     6. Populates the dashboard (totals, per-category counts).

   IMPORTANT: This dataset is fictional/demonstration data — see data.json
   for the disclaimer. Do not replace with real personal data without
   review by the appropriate institutional/ethics authority.
   ========================================================================== */

// ---------------------------------------------------------------------------
// 1. MAP INITIALISATION
// ---------------------------------------------------------------------------

// Approximate centre of Mutare, Zimbabwe
const MUTARE_CENTER = [-18.9707, 32.6709];
const DEFAULT_ZOOM = 13;

const map = L.map("map", {
  center: MUTARE_CENTER,
  zoom: DEFAULT_ZOOM,
  zoomControl: false // we add it manually below, positioned top-right
});

// Zoom controls (top-right, out of the way of the layer switcher)
L.control.zoom({ position: "topright" }).addTo(map);

// Scale bar (bottom-left), metric units appropriate for a Zimbabwean audience
L.control.scale({ position: "bottomleft", metric: true, imperial: false }).addTo(map);

// ---------------------------------------------------------------------------
// 2. BASEMAPS
//    All tile sources below are public services that do not require an API
//    key. Google tile endpoints are intentionally NOT used, per assignment
//    requirements. Each layer is clearly labelled in the layer switcher.
// ---------------------------------------------------------------------------

// -- Satellite: Esri World Imagery (free, public, no key required)
const satelliteLayer = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    attribution:
      "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
    maxZoom: 19
  }
);

// -- Hybrid: Esri World Imagery + Esri Reference labels/boundaries overlay,
//    combined into a single Leaflet layer group so it behaves as one basemap
//    option in the layer switcher.
const hybridImagery = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {
    attribution: "Tiles &copy; Esri &mdash; World Imagery",
    maxZoom: 19
  }
);
const hybridLabels = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  {
    attribution: "Labels &copy; Esri &mdash; World Boundaries and Places",
    maxZoom: 19
  }
);
const hybridLayer = L.layerGroup([hybridImagery, hybridLabels]);

// -- Terrain: OpenTopoMap (free, public, no key required, OSM-derived)
const terrainLayer = L.tileLayer(
  "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
  {
    attribution:
      "Map data: &copy; OpenStreetMap contributors, SRTM &mdash; Style: &copy; OpenTopoMap (CC-BY-SA)",
    maxZoom: 17,
    subdomains: "abc"
  }
);

// Default basemap on load
hybridLayer.addTo(map);

const baseMaps = {
  "Hybrid (Imagery + Labels)": hybridLayer,
  "Satellite (Imagery only)": satelliteLayer,
  "Terrain (Topographic)": terrainLayer
};

// ---------------------------------------------------------------------------
// 3. VENDING POINTS LAYER
// ---------------------------------------------------------------------------

// Layer group that holds all vending-site markers; toggled by the
// "Show vending site points" checkbox and the layer control.
const vendingLayer = L.layerGroup().addTo(map);

// Colour per status — mirrors the legend in the sidebar
const STATUS_COLORS = {
  "Active": "#e63946",
  "Under Notice": "#f4a261",
  "Removed": "#6c757d"
};

// Full dataset (kept in memory once loaded) and the currently applied filters
let allSites = [];
let markerById = {}; // site_id -> Leaflet marker, for quick lookup during filtering

// Overlay object added to the layer control once data has loaded, so users
// can also toggle the vending layer from the standard Leaflet control.
let overlayMaps = {};
let layerControl = null;

// ---------------------------------------------------------------------------
// 4. CREATE A MARKER FOR A SINGLE SITE
// ---------------------------------------------------------------------------

function createMarker(site) {
  const color = STATUS_COLORS[site.status] || "#333333";

  const marker = L.circleMarker([site.latitude, site.longitude], {
    radius: 8,
    fillColor: color,
    color: "#1f2724",
    weight: 1,
    opacity: 0.9,
    fillOpacity: 0.85
  });

  // Popup shows ONLY non-personal, site-level information, per the
  // assignment's privacy requirement.
  const popupHtml = `
    <div class="popup-title">${escapeHtml(site.site_name)}</div>
    <div class="popup-row"><strong>Site ID:</strong> ${escapeHtml(site.site_id)}</div>
    <div class="popup-row"><strong>Category:</strong> ${escapeHtml(site.vending_category)}</div>
    <div class="popup-row"><strong>Observed:</strong> ${escapeHtml(site.observation_date)}</div>
    <div class="popup-row"><strong>Location:</strong> ${escapeHtml(site.location_description)}</div>
    <div class="popup-row">
      <strong>Status:</strong>
      <span class="status-pill" style="background:${color};">${escapeHtml(site.status)}</span>
    </div>
  `;
  marker.bindPopup(popupHtml);

  return marker;
}

// Basic HTML-escaping helper so dataset text can never break the popup markup
function escapeHtml(str) {
  if (str === undefined || str === null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------------------------------------------------------------------------
// 5. LOAD DATA FROM data.json
// ---------------------------------------------------------------------------

const resultsCountEl = document.getElementById("resultsCount");

fetch("data.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to load data.json (HTTP ${response.status})`);
    }
    return response.json();
  })
  .then((data) => {
    allSites = data.sites || [];
    initialiseMarkers(allSites);
    populateFilterOptions(allSites);
    updateDashboardStats(allSites);
    fitMapToPoints(allSites);
    setupLayerControl();
    resultsCountEl.textContent = `Showing ${allSites.length} of ${allSites.length} sites`;
  })
  .catch((err) => {
    console.error(err);
    resultsCountEl.textContent = "Error loading data.json — see console for details";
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
  map.fitBounds(bounds, { padding: [40, 40] });
}

function setupLayerControl() {
  overlayMaps = { "Vending Sites": vendingLayer };
  layerControl = L.control.layers(baseMaps, overlayMaps, { collapsed: false }).addTo(map);
}

// ---------------------------------------------------------------------------
// 6. DASHBOARD — TOTALS AND CATEGORY BREAKDOWN
// ---------------------------------------------------------------------------

function updateDashboardStats(sites) {
  document.getElementById("totalSites").textContent = sites.length;

  const counts = {};
  sites.forEach((s) => {
    counts[s.vending_category] = (counts[s.vending_category] || 0) + 1;
  });

  const container = document.getElementById("categoryStats");
  container.innerHTML = "";

  Object.keys(counts)
    .sort()
    .forEach((category) => {
      const row = document.createElement("div");
      row.className = "category-row";
      row.innerHTML = `<span>${escapeHtml(category)}</span><span class="count">${counts[category]}</span>`;
      container.appendChild(row);
    });
}

// ---------------------------------------------------------------------------
// 7. FILTER DROPDOWNS — POPULATE FROM DATA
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
//    A single applyFilters() function re-evaluates every marker against the
//    current search text, category filter, and status filter, so the three
//    controls always compose correctly together.
// ---------------------------------------------------------------------------

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const statusFilter = document.getElementById("statusFilter");
const resetBtn = document.getElementById("resetFilters");
const togglePointsCheckbox = document.getElementById("toggleVendingPoints");

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const status = statusFilter.value;

  let visibleCount = 0;

  Object.values(markerById).forEach(({ marker, site }) => {
    const matchesQuery =
      query === "" ||
      site.site_id.toLowerCase().includes(query) ||
      site.site_name.toLowerCase().includes(query);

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

  resultsCountEl.textContent = `Showing ${visibleCount} of ${allSites.length} sites`;
}

searchInput.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);
statusFilter.addEventListener("change", applyFilters);

resetBtn.addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  statusFilter.value = "all";
  togglePointsCheckbox.checked = true;
  map.addLayer(vendingLayer);
  applyFilters();
});

// ---------------------------------------------------------------------------
// 9. SHOW / HIDE ALL VENDING POINTS
// ---------------------------------------------------------------------------

togglePointsCheckbox.addEventListener("change", () => {
  if (togglePointsCheckbox.checked) {
    map.addLayer(vendingLayer);
    applyFilters(); // re-apply current filters when turning back on
  } else {
    map.removeLayer(vendingLayer);
  }
});

// ---------------------------------------------------------------------------
// 10. RESPONSIVE SIDEBAR TOGGLE (mobile)
// ---------------------------------------------------------------------------

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebarToggle");

sidebarToggle.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  sidebarToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
});
