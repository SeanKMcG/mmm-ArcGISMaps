/* MagicMirror²
 * Node Helper: MMM-ArcGISMaps
 *
 * The map renders entirely client-side via the ArcGIS JS API in an iframe,
 * so this helper is a minimal stub.
 *
 * It is kept here as the foundation for future server-side features such as:
 *   - Fetching feature data from secure ArcGIS REST endpoints
 *   - Pre-processing large datasets before sending to the front-end
 *   - Scheduled refresh notifications triggered from Node
 */

"use strict";

const NodeHelper = require("node_helper");

module.exports = NodeHelper.create({

  start: function () {
    console.log("[MMM-ArcGISMaps] node_helper started.");
  },

  socketNotificationReceived: function (notification, payload) {
    // Reserved for future use
    console.log("[MMM-ArcGISMaps] Received socket notification:", notification);
  },
});
