"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouteIcon = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const createIcon_1 = require("../createIcon");
/**
 * RouteIcon — Airdata signature flight route, airway corridor, and trajectory icon.
 * Features unambiguous departure waypoint -> ascending flight path -> arrival heading vector.
 * Completely eliminates musical-note ambiguity with directional vector and controlled leg accent.
 */
exports.RouteIcon = (0, createIcon_1.createIcon)('RouteIcon', () => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("circle", { cx: "4", cy: "18", r: "2" }), (0, jsx_runtime_1.jsx)("path", { d: "M 6 18 C 10.5 18, 11 12, 13.5 9.5" }), (0, jsx_runtime_1.jsx)("path", { className: "ds-icon__accent", d: "M 13.5 9.5 C 15.5 7.5, 17 6.5, 20 6.5" }), (0, jsx_runtime_1.jsx)("path", { className: "ds-icon__accent", d: "M 15.5 3.5 L 20.5 6.5 L 15.5 9.5" })] })), { isSignature: true });
//# sourceMappingURL=RouteIcon.js.map