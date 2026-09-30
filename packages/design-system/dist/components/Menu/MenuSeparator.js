"use strict";
'use client';
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuSeparator = MenuSeparator;
const jsx_runtime_1 = require("react/jsx-runtime");
const clsx_1 = __importDefault(require("clsx"));
function MenuSeparator({ className, ...restProps }) {
    return ((0, jsx_runtime_1.jsx)("div", { role: "separator", "aria-orientation": "horizontal", className: (0, clsx_1.default)('ds-menu-separator', className), ...restProps }));
}
//# sourceMappingURL=MenuSeparator.js.map