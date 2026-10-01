"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouteIcon = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const createIcon_1 = require("../createIcon");
/**
 * RouteIcon — Airdata signature flight route, airway corridor, and trajectory icon.
 * Features connected waypoint navigation with directional vector accent layer.
 */
exports.RouteIcon = (0, createIcon_1.createIcon)('RouteIcon', () => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("circle", { cx: "5.5", cy: "18.5", r: "2.5" }), (0, jsx_runtime_1.jsx)("circle", { cx: "5.5", cy: "18.5", r: "1", fill: "currentColor", stroke: "none" }), (0, jsx_runtime_1.jsx)("path", { d: "M 8 18.5 C 13.5 18.5 10.5 5.5 16 5.5" }), (0, jsx_runtime_1.jsx)("circle", { cx: "18.5", cy: "5.5", r: "2.5" }), (0, jsx_runtime_1.jsx)("path", { className: "ds-icon__accent", d: "M 14.5 3.5 L 20.5 5.5 L 18.5 11.5" }), (0, jsx_runtime_1.jsx)("circle", { className: "ds-icon__accent-fill", cx: "18.5", cy: "5.5", r: "1.25" })] })));
//# sourceMappingURL=RouteIcon.js.map