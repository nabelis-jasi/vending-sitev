/* ==========================================================================
   Mutare Vending-Sites GIS — Stylesheet
   Palette: deep map-teal, warm terracotta accent (status: active),
            amber (under notice), slate grey (removed).
   ========================================================================== */

:root {
  --color-bg: #f6f7f5;
  --color-panel: #ffffff;
  --color-header: #123b3a;      /* deep teal — "surveyor" tone */
  --color-header-text: #f2efe6;
  --color-accent: #1f6f6b;      /* teal accent */
  --color-accent-dark: #0d2e2d;
  --color-border: #dfe3df;
  --color-text: #1f2724;
  --color-text-muted: #5a655f;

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
  font-family: "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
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
  padding: 0 20px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.15);
  z-index: 1000;
  position: relative;
}

.header-title h1 {
  font-size: 1.05rem;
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
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
}

/* ---------------------------------------------------------------- banner */

.sample-banner {
  height: var(--banner-height);
  background: #fff3cd;
  color: #6b5200;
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
  padding: 16px 16px 8px;
}

.panel {
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 16px;
  margin-bottom: 16px;
}

.panel:last-of-type { border-bottom: none; }

.panel h2 {
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--color-accent-dark);
  margin: 0 0 10px;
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
  background: linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-dark) 100%);
  color: #fff;
  border-radius: 10px;
  padding: 14px 16px;
  margin-bottom: 10px;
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
  background: var(--color-bg);
  border-radius: 6px;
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
  border-radius: 6px;
  font-size: 0.85rem;
  background: #fff;
  color: var(--color-text);
}

.text-input:focus, .select-input:focus {
  outline: 2px solid var(--color-accent);
  outline-offset: 1px;
}

.btn-secondary {
  margin-top: 12px;
  width: 100%;
  padding: 8px 10px;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.82rem;
  color: var(--color-accent-dark);
}

.btn-secondary:hover { background: #eef1ee; }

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
  border: 1px solid rgba(0,0,0,0.25);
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
  border-radius: 20px;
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
}
