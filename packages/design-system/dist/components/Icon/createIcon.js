"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createIcon = createIcon;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
require("./Icon.css");
/**
 * Higher-order factory function to create typed, accessible Airdata SVG Icon components.
 * Enforces canonical 24×24 viewBox, stroke-linecap="round", stroke-linejoin="round",
 * stroke="currentColor", fill="none", and WCAG accessibility contracts.
 */
function createIcon(displayName, renderPaths) {
    const IconComponent = React.forwardRef(function (props, ref) {
        const { size = 'md', tone = 'default', accent = false, decorative = true, title, 'aria-label': ariaLabel, className, style, ...rest } = props;
        const generatedId = React.useId();
        const titleId = `ds-icon-title-${generatedId.replace(/:/g, '')}`;
        const isDecorative = decorative && !title && !ariaLabel;
        if (process.env.NODE_ENV !== 'production') {
            if (!isDecorative && !title && !ariaLabel) {
                console.warn(`[Airdata Design System] <${displayName}>: Non-decorative icon (decorative={false}) requires an accessible name via "title" or "aria-label".`);
            }
        }
        const classes = (0, clsx_1.clsx)('ds-icon', `ds-icon--size-${size}`, `ds-icon--tone-${tone}`, {
            'ds-icon--accent': accent,
        }, className);
        return ((0, jsx_runtime_1.jsxs)("svg", { ref: ref, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: classes, style: style, focusable: "false", "aria-hidden": isDecorative ? true : undefined, role: isDecorative ? undefined : 'img', "aria-label": !isDecorative && ariaLabel ? ariaLabel : undefined, "aria-labelledby": !isDecorative && title ? titleId : undefined, ...rest, children: [!isDecorative && title ? (0, jsx_runtime_1.jsx)("title", { id: titleId, children: title }) : null, renderPaths({ accent })] }));
    });
    IconComponent.displayName = displayName;
    return IconComponent;
}
//# sourceMappingURL=createIcon.js.map