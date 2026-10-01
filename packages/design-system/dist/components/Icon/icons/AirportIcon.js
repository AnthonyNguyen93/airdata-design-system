"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AirportIcon = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const createIcon_1 = require("../createIcon");
/**
 * AirportIcon — Airdata signature aerodrome, runway, and terminal operations icon.
 * Features runway centerline perspective with controlled approach beacon accent layer.
 */
exports.AirportIcon = (0, createIcon_1.createIcon)('AirportIcon', () => ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("path", { d: "M 5 21.5 L 9 7.5" }), (0, jsx_runtime_1.jsx)("path", { d: "M 19 21.5 L 15 7.5" }), (0, jsx_runtime_1.jsx)("path", { d: "M 8 7.5 H 16" }), (0, jsx_runtime_1.jsx)("path", { d: "M 12 10.5 V 12.5 M 12 15 V 17 M 12 19.5 V 21.5" }), (0, jsx_runtime_1.jsx)("circle", { className: "ds-icon__accent-fill", cx: "12", cy: "3.5", r: "1.5" }), (0, jsx_runtime_1.jsx)("path", { className: "ds-icon__accent", d: "M 8.5 3.5 H 7 M 15.5 3.5 H 17" })] })));
//# sourceMappingURL=AirportIcon.js.map