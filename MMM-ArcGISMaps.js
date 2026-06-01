/* MagicMirror²
 * Module: MMM-ArcGISMaps
 *
 * Displays an ArcGIS Web Map (by Item ID) using the ArcGIS Maps SDK
 * for JavaScript ESM CDN (4.x). The map is rendered directly in the
 * MagicMirror DOM — no iframe, no AMD/Dojo loader, no build step.
 *
 * Dynamic import() pulls only the three SDK modules needed at runtime.
 * esriConfig.assetsPath points the ESM build at its CDN-hosted workers,
 * fonts, and images so nothing needs to be bundled locally.
 *
 * Configuration options:
 *   itemId    {string}   - ArcGIS Online Web Map Item ID       (required)
 *   apiKey    {string}   - ArcGIS Developer API Key            (required for non-public maps/basemaps)
 *   width     {string}   - CSS width  of the map container     (default: "800px")
 *   height    {string}   - CSS height of the map container     (default: "500px")
 *   mapCenter {number[]} - [longitude, latitude] override      (default: null — use webmap extent)
 *   mapLevel  {number}   - Zoom level override (0–23)          (default: null — use webmap extent)
 *   showUI    {boolean}  - Show ArcGIS zoom / attribution UI   (default: false)
 */

Module.register("MMM-ArcGISMaps", {

  // ── ESM CDN base — update the version segment here to upgrade the SDK ────────
  ARCGIS_CDN: "https://js.arcgis.com/4.30/@arcgis/core/",

  // ── Defaults ──────────────────────────────────────────────────────────────────
  defaults: {
    itemId:    "",
    apiKey:    "",
    width:     "800px",
    height:    "500px",
    mapCenter: null,   // [longitude, latitude] — null uses the webmap's saved extent
    mapLevel:  null,   // zoom level            — null uses the webmap's saved extent
    showUI:    false,
  },

  // ── Lifecycle ─────────────────────────────────────────────────────────────────
  start: function () {
    Log.info("[MMM-ArcGISMaps] Module started.");
    this.mapView = null;   // holds the MapView instance for future cleanup
  },

  // Returns the ArcGIS dark-theme CSS from the ESM CDN assets path.
  // MagicMirror injects this as a <link> before getDom() is called.
  getStyles: function () {
    return [
      this.ARCGIS_CDN + "assets/esri/themes/dark/main.css",
      "MMM-ArcGISMaps.css",
    ];
  },

  // ── DOM ───────────────────────────────────────────────────────────────────────
  getDom: function () {
    const wrapper = document.createElement("div");
    wrapper.className = "mmm-arcgis-wrapper";
    wrapper.style.width  = this.config.width;
    wrapper.style.height = this.config.height;

    // Guard: require an Item ID before doing anything
    if (!this.config.itemId) {
      const notice = document.createElement("span");
      notice.className = "bright small";
      notice.innerText = "MMM-ArcGISMaps: No itemId set in config.js";
      wrapper.appendChild(notice);
      return wrapper;
    }

    // The SDK needs a real DOM node with a stable id as its container
    const mapDiv = document.createElement("div");
    mapDiv.id        = `mmm-arcgis-map-${this.identifier}`;
    mapDiv.className = "mmm-arcgis-map";
    wrapper.appendChild(mapDiv);

    // Defer init so the node is in the live document before MapView measures it
    setTimeout(() => this._initMap(mapDiv.id), 0);

    return wrapper;
  },

  // ── Map initialisation (async) ────────────────────────────────────────────────
  _initMap: async function (containerId) {
    const base = this.ARCGIS_CDN;

    try {
      // Pull only the modules we need via dynamic import — no global require()
      const [
        { default: esriConfig },
        { default: WebMap     },
        { default: MapView    },
      ] = await Promise.all([
        import(base + "config.js"),
        import(base + "WebMap.js"),
        import(base + "views/MapView.js"),
      ]);

      // Tell the ESM build where its workers, fonts, and sprites live.
      // Without this the SDK looks in the wrong place and silently fails.
      esriConfig.assetsPath = base + "assets";

      if (this.config.apiKey) {
        esriConfig.apiKey = this.config.apiKey;
      }

      // Load the Web Map by portal Item ID
      const webmap = new WebMap({
        portalItem: { id: this.config.itemId },
      });

      // Only override center/zoom when the user explicitly set them —
      // otherwise the webmap's own saved extent is used as-is.
      const viewConfig = {
        container: containerId,
        map: webmap,
        ui: {
          components: this.config.showUI ? ["zoom", "attribution"] : [],
        },
      };

      if (Array.isArray(this.config.mapCenter) && this.config.mapCenter.length === 2) {
        viewConfig.center = this.config.mapCenter;
      }
      if (this.config.mapLevel !== null && this.config.mapLevel !== undefined) {
        viewConfig.zoom = this.config.mapLevel;
      }

      this.mapView = new MapView(viewConfig);

      this.mapView.when(() => {
        Log.info("[MMM-ArcGISMaps] WebMap loaded:", this.config.itemId);
      });

      this.mapView.when().catch((err) => {
        Log.error("[MMM-ArcGISMaps] MapView error:", err);
        this._showError(containerId, err.message);
      });

    } catch (err) {
      Log.error("[MMM-ArcGISMaps] Failed to import ArcGIS ESM modules:", err);
      this._showError(containerId, err.message);
    }
  },

  // ── Error display ─────────────────────────────────────────────────────────────
  _showError: function (containerId, message) {
    const el = document.getElementById(containerId);
    if (el) {
      el.innerHTML = `<p class="mmm-arcgis-error">${message || "Map failed to load. Check itemId and apiKey."}</p>`;
    }
  },

  // ── Suspend / Resume ─────────────────────────────────────────────────────────
  suspend: function () {
    // Called by MagicMirror when the module is hidden.
    // Destroying the view frees GPU / WebGL memory on the mirror device.
    if (this.mapView && !this.mapView.destroyed) {
      this.mapView.destroy();
      this.mapView = null;
      Log.info("[MMM-ArcGISMaps] MapView destroyed on suspend.");
    }
  },

  resume: function () {
    // Re-render the DOM (and re-init the map) when the module is shown again.
    this.updateDom();
  },
});
