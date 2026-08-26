/* ==========================================================================
   Mutare Vending-Sites GIS — Stylesheet
   Palette: deep map-teal, warm terracotta accent (status: active),
            amber (under notice), slate grey (removed).
   ========================================================================== */

:root {
  --color-bg: #eef2ef;
  --color-panel: #ffffff;
  --color-header: #123b3a;      /* deep teal — "surveyor" tone */
  --color-header-text: #f2efe6;
  --color-accent: #d95d39;      /* terracotta accent */
  --color-accent-dark: #0d2e2d;
  --color-border: #d7dfda;
  --color-text: #1f2724;
  --color-text-muted: #5a655f;
  --color-soft: #f5f7f4;

  --status-active: #e63946;
  --status-notice: #f4a261;
  --status-removed: #6c757d;

  --sidebar-width: 320px;
  --header-height: 64px;
  --banner-height: 34px;
}

* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: "Trebuchet MS", "Segoe UI", sans-serif;
  color: var(--color-text);
  background: var(--color-bg);
}

/* ---------------------------------------------------------------- header */

.app-header {
  height: var(--header-height);
  background: var(--color-header);
  color: var(--color-header-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 3px 14px rgba(18,59,58,0.2);
  z-index: 1000;
  position: relative;
}

.header-title h1 {
  font-size: 1.12rem;
  margin: 0;
  font-weight: 600;
  letter-spacing: 0.2px;
}

.header-title .subtitle {
  margin: 2px 0 0;
  font-size: 0.78rem;
  color: #cfe3e1;
}

.sidebar-toggle {
  display: none;
  background: transparent;
  border: 1px solid rgba(255,255,255,0.4);
  color: var(--color-header-text);
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
}

/* ---------------------------------------------------------------- banner */

.sample-banner {
  height: var(--banner-height);
  background: #fff0cf;
  color: #704f00;
  font-size: 0.78rem;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  text-align: center;
  border-bottom: 1px solid #f0d98a;
}

/* ---------------------------------------------------------------- layout */

.app-body {
  display: flex;
  height: calc(100% - var(--header-height) - var(--banner-height));
}

/* -------------------------------------------------------------- sidebar */

.sidebar {
  width: var(--sidebar-width);
  min-width: var(--sidebar-width);
  background: var(--color-panel);
  border-right: 1px solid var(--color-border);
  overflow-y: auto;
  padding: 20px 18px 10px;
  box-shadow: 4px 0 18px rgba(23,43,36,0.06);
}

.panel {
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 18px;
  margin-bottom: 18px;
}

.panel:last-of-type { border-bottom: none; }

.panel h2 {
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--color-accent-dark);
  margin: 0 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel h2::before {
  content: "";
  width: 4px;
  height: 16px;
  border-radius: 2px;
  background: var(--color-accent);
}

.panel-note {
  font-size: 0.8rem;
  color: var(--color-text-muted);
  line-height: 1.4;
  margin: 6px 0 0;
}

.stat-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  background: linear-gradient(135deg, #d95d39 0%, #a83f2e 100%);
  color: #fff;
  border-radius: 6px;
  padding: 16px 18px;
  margin-bottom: 10px;
  box-shadow: 0 8px 18px rgba(168,63,46,0.18);
}

.stat-number {
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.stat-label {
  font-size: 0.75rem;
  opacity: 0.9;
  margin-top: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.category-stats {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.category-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  padding: 6px 10px;
  background: var(--color-soft);
  border-radius: 4px;
  border: 1px solid var(--color-border);
}

.category-row span.count {
  font-weight: 700;
  color: var(--color-accent-dark);
}

.field-label {
  display: block;
  font-size: 0.78rem;
  color: var(--color-text-muted);
  margin: 10px 0 4px;
}

.text-input, .select-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  font-size: 0.85rem;
  background: var(--color-soft);
  color: var(--color-text);
}

.text-input:focus, .select-input:focus {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  background: #fff;
}

.btn-secondary {
  margin-top: 12px;
  width: 100%;
  padding: 8px 10px;
  background: var(--color-accent-dark);
  border: 1px solid var(--color-border);
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.82rem;
  color: #fff;
  font-weight: 700;
  transition: background 0.15s ease, transform 0.15s ease;
}

.btn-secondary:hover { background: #1f5b58; transform: translateY(-1px); }

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  margin-bottom: 6px;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
  border: 2px solid rgba(255,255,255,0.9);
  box-shadow: 0 0 0 1px rgba(0,0,0,0.22);
}

.sidebar-footer {
  font-size: 0.7rem;
  color: var(--color-text-muted);
  text-align: center;
  padding: 10px 0 4px;
}

/* -------------------------------------------------------------- map area */

.map-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
}

#map {
  width: 100%;
  height: 100%;
}

.results-count {
  position: absolute;
  bottom: 14px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(18, 59, 58, 0.92);
  color: #fff;
  padding: 6px 14px;
  border-radius: 4px;
  font-size: 0.78rem;
  z-index: 900;
  box-shadow: 0 2px 8px rgba(0,0,0,0.25);
}

/* -------------------------------------------------------- Leaflet popups */

.leaflet-popup-content-wrapper {
  border-radius: 8px;
}

.popup-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--color-accent-dark);
  margin-bottom: 4px;
}

.popup-row {
  font-size: 0.8rem;
  margin: 2px 0;
}

.popup-row strong {
  color: var(--color-text-muted);
  font-weight: 600;
}

.status-pill {
  display: inline-block;
  padding: 1px 8px;
  border-radius: 12px;
  font-size: 0.72rem;
  color: #fff;
  font-weight: 600;
}

/* ------------------------------------------------------------ responsive */

@media (max-width: 860px) {
  .sidebar-toggle { display: inline-block; }

  .sidebar {
    position: absolute;
    top: calc(var(--header-height) + var(--banner-height));
    left: 0;
    bottom: 0;
    z-index: 1200;
    box-shadow: 4px 0 14px rgba(0,0,0,0.2);
    transform: translateX(-100%);
    transition: transform 0.2s ease;
  }

  .sidebar.open {
    transform: translateX(0);
  }

  .header-title h1 { font-size: 0.9rem; }
  .header-title .subtitle { font-size: 0.7rem; }

  .app-header { padding: 0 14px; }
  .sidebar-toggle { padding: 7px 10px; }
}
