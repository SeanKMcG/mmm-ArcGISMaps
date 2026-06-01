# MMM-ArcGISMaps

A [MagicMirror²](https://magicmirror.builders/) module that displays an **ArcGIS Web Map** on your mirror using the [ArcGIS Maps SDK for JavaScript](https://developers.arcgis.com/javascript/latest/) **ESM CDN** (v4.x).

The map renders directly in the MagicMirror DOM. The ESM build has no AMD/Dojo loader and no global `require`, so it integrates cleanly alongside MagicMirror's own module system — no iframe, no bundler, no build step.

---

## Features

- Renders any **public or private ArcGIS Online Web Map** by Item ID  
- Respects the **Web Map's own refresh settings** (layer auto-refresh, pop-ups, saved extent)  
- Configurable **width, height, center, and zoom** overrides  
- Dark theme by default — blends naturally with the MagicMirror UI  
- Graceful **error messages** when the Item ID or API Key is invalid  
- **Suspend/resume** support — destroys the WebGL context when hidden to free GPU memory  
- Zero npm dependencies  

---

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/YOUR_USERNAME/mmm-ArcGISMaps.git
# No `npm install` needed — there are no npm dependencies
```

---

## Configuration

Add the module to your `~/MagicMirror/config/config.js`:

```javascript
{
  module: "MMM-ArcGISMaps",
  position: "bottom_center",   // Any MagicMirror region
  config: {
    itemId: "YOUR_WEBMAP_ITEM_ID",   // Required
    apiKey: "YOUR_ARCGIS_API_KEY",   // Required for non-public maps

    // --- Optional overrides ---
    // Leave these out to use the Web Map's own saved settings:
    // mapCenter: [-75.165, 39.952],  // [longitude, latitude]
    // mapLevel:  12,                 // Zoom level (0–23)

    width:  "800px",   // Default: "800px"
    height: "500px",   // Default: "500px"
    showUI: false,     // true = show zoom buttons & attribution
  }
}
```

---

## Config Options

| Option      | Type       | Default    | Description                                                                                    |
| ----------- | ---------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `itemId`    | `string`   | `""`       | **Required.** The ArcGIS Online Web Map Item ID.                                              |
| `apiKey`    | `string`   | `""`       | ArcGIS Developer API Key. Required for private items and Esri basemap tiles.                  |
| `width`     | `string`   | `"800px"`  | CSS width of the map container. Accepts any valid CSS value (e.g. `"100%"`, `"600px"`).       |
| `height`    | `string`   | `"500px"`  | CSS height of the map container.                                                               |
| `mapCenter` | `number[]` | `null`     | `[longitude, latitude]` override. Omit to use the Web Map's saved extent.                    |
| `mapLevel`  | `number`   | `null`     | Zoom level (0–23) override. Omit to use the Web Map's saved extent.                          |
| `showUI`    | `boolean`  | `false`    | Show ArcGIS UI controls (zoom buttons, attribution). Recommended `false` for mirror use.      |

---

## Getting Your Item ID

1. Open [ArcGIS Online](https://www.arcgis.com) and navigate to your Web Map.
2. The Item ID is the 32-character string in the URL:
   ```
   https://www.arcgis.com/home/item.html?id=XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
                                              ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
   ```
3. You can also find it on the item's **Overview** page under **Details**.

---

## Getting an API Key

1. Sign up at [ArcGIS Developers](https://developers.arcgis.com/).
2. Go to **Dashboard → API Keys → New API Key**.
3. Grant the key access to **Basemaps** and **Portal**.
4. Copy the key into your `config.js`.

> **Note:** Public Web Maps that use Esri basemaps still need an API key for basemap tile access. Web Maps using your own tile services can be loaded without one.

---

## How It Works

1. `getStyles()` loads the ArcGIS dark-theme CSS directly from the ESM CDN — no local copy needed.
2. `getDom()` creates a `<div>` container and schedules `_initMap()` with a `setTimeout` so the node is in the live document before the SDK tries to measure it.
3. `_initMap()` uses `Promise.all` + dynamic `import()` to fetch only the three SDK modules needed (`config`, `WebMap`, `MapView`) from the ESM CDN. Because this is the ESM build, there is no AMD loader and no global `require` — it integrates cleanly with MagicMirror's JavaScript environment.
4. `esriConfig.assetsPath` is set to the CDN's `assets/` directory so the SDK can locate its web workers, fonts, and sprite images at runtime.
5. The Web Map's saved layers, refresh intervals, pop-up configs, and default extent are all applied automatically by the API.
6. `suspend()` destroys the MapView to free WebGL/GPU memory when MagicMirror hides the module; `resume()` rebuilds it.

---

## Upgrading the SDK Version

The CDN version is defined in a single constant at the top of `MMM-ArcGISMaps.js`:

```javascript
ARCGIS_CDN: "https://js.arcgis.com/4.30/@arcgis/core/",
```

Change `4.30` to the desired version and save — no other files need updating.

---

## File Structure

```
mmm-ArcGISMaps/
├── MMM-ArcGISMaps.js    # MagicMirror module — ESM dynamic imports, map init
├── MMM-ArcGISMaps.css   # Wrapper, map container, and error styles
├── node_helper.js       # Minimal Node helper stub (reserved for future features)
├── package.json
├── .gitignore
└── README.md
```

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---|---|---|
| "No itemId configured" | `itemId` missing from config | Add `itemId` to `config.js` |
| "Web Map failed to load" | Wrong Item ID or missing API key | Verify Item ID; add a valid `apiKey` |
| Basemap tiles not loading | API key missing Basemap scope | Recreate key with Basemap access |
| Blank / grey map area | Item is not a Web Map type | Confirm the portal item is a **Web Map** |
| Map appears but then goes blank | WebGL context lost | Ensure `showUI: false` and no conflicting CSS `transform` on parent elements |

---

## License

MIT
