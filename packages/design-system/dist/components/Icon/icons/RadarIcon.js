"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RadarIcon = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const createIcon_1 = require("../createIcon");
/**
 * RadarIcon — Airdata signature airspace monitoring, ATC radar, and surveillance icon.
 * Features calibrated range rings and radial sweep with controlled target return blip accent.
 */
exports.RadarIcon = (0, createIcon_1.createIcon)('RadarIcon', () => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "9.5" }), (0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "5" }), (0, jsx_runtime_1.jsx)("path", { d: "M 12 2.5 V 4.5 M 12 19.5 V 21.5 M 2.5 12 H 4.5 M 19.5 12 H 21.5" }), (0, jsx_runtime_1.jsx)("path", { d: "M 12 12 L 19 6" }), (0, jsx_runtime_1.jsx)("circle", { className: "ds-icon__accent-fill", cx: "16", cy: "8", r: "1.5" }), (0, jsx_runtime_1.jsx)("path", { className: "ds-icon__accent", d: "M 16 8 L 18 6.5" })] })));
//# sourceMappingURL=RadarIcon.js.map