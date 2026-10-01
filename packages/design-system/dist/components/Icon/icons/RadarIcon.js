"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RadarIcon = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const createIcon_1 = require("../createIcon");
/**
 * RadarIcon — Airdata signature airspace surveillance, ATC radar, and tracking icon.
 * Eliminates bullseye/target confusion by removing full crosshairs and inner rings.
 * Emphasizes active sweep beam and tracked aircraft return blip with heading vector.
 */
exports.RadarIcon = (0, createIcon_1.createIcon)('RadarIcon', () => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "9.5" }), (0, jsx_runtime_1.jsx)("path", { d: "M 12 2.5 V 5 M 12 19 V 21.5 M 2.5 12 H 5 M 19 12 H 21.5" }), (0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "1.5", fill: "currentColor", stroke: "none" }), (0, jsx_runtime_1.jsx)("path", { d: "M 12 12 L 19 6" }), (0, jsx_runtime_1.jsx)("path", { d: "M 12 12 L 15.5 3", strokeDasharray: "1.5 2" }), (0, jsx_runtime_1.jsx)("circle", { className: "ds-icon__accent-fill", cx: "16", cy: "8", r: "1.75" }), (0, jsx_runtime_1.jsx)("path", { className: "ds-icon__accent", d: "M 16 8 L 19 6" }), (0, jsx_runtime_1.jsx)("circle", { className: "ds-icon__accent-fill", cx: "13.5", cy: "10", r: "1" })] })), { isSignature: true });
//# sourceMappingURL=RadarIcon.js.map