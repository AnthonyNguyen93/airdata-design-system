"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MapIcon = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const createIcon_1 = require("../createIcon");
/**
 * MapIcon — Airdata signature aeronautical sectional chart and airspace navigation icon.
 * Preserves three-panel chart structure while establishing domain identity through
 * an intersecting airway track and ICAO RNAV navigational fix diamond accent.
 */
exports.MapIcon = (0, createIcon_1.createIcon)('MapIcon', () => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("path", { d: "M 3 6 L 8.5 3.5 V 18 L 3 20.5 Z" }), (0, jsx_runtime_1.jsx)("path", { d: "M 8.5 3.5 L 15.5 6 V 20.5 L 8.5 18 Z" }), (0, jsx_runtime_1.jsx)("path", { d: "M 15.5 6 L 21 3.5 V 18 L 15.5 20.5 Z" }), (0, jsx_runtime_1.jsx)("path", { d: "M 4.5 15 L 8.5 13.2 M 15.5 10.8 L 19.5 9", strokeDasharray: "1.5 2" }), (0, jsx_runtime_1.jsx)("path", { className: "ds-icon__accent", d: "M 12 8 L 14.5 11.5 L 12 15 L 9.5 11.5 Z" }), (0, jsx_runtime_1.jsx)("circle", { className: "ds-icon__accent-fill", cx: "12", cy: "11.5", r: "1" })] })), { isSignature: true });
//# sourceMappingURL=MapIcon.js.map