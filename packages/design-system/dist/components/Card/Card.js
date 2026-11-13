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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Card = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const CardMeta = ({ avatar, title, description, className, ...rest }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: (0, clsx_1.default)('ds-card__meta', className), ...rest, children: [avatar && (0, jsx_runtime_1.jsx)("div", { className: "ds-card__meta-avatar", children: avatar }), (title || description) && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-card__meta-detail", children: [title && (0, jsx_runtime_1.jsx)("div", { className: "ds-card__meta-title", children: title }), description && (0, jsx_runtime_1.jsx)("div", { className: "ds-card__meta-description", children: description })] }))] }));
};
CardMeta.displayName = 'Card.Meta';
exports.Card = React.forwardRef(function Card({ size = 'medium', bordered = true, hoverable = false, title, subtitle, extra, cover, actions, headStyle, bodyStyle, className, children, ...rest }, ref) {
    const isSmall = size === 'small' || size === 'sm';
    const sizeClass = isSmall ? 'ds-card--sm' : 'ds-card--md';
    const hasHead = Boolean(title || subtitle || extra);
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: (0, clsx_1.default)('ds-card', sizeClass, {
            'ds-card--bordered': bordered,
            'ds-card--hoverable': hoverable,
        }, className), ...rest, children: [cover && (0, jsx_runtime_1.jsx)("div", { className: "ds-card__cover", children: cover }), hasHead && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-card__head", style: headStyle, children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-card__title-group", children: [title && (0, jsx_runtime_1.jsx)("div", { className: "ds-card__title", children: title }), subtitle && (0, jsx_runtime_1.jsx)("div", { className: "ds-card__subtitle", children: subtitle })] }), extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-card__extra", children: extra })] })), children && ((0, jsx_runtime_1.jsx)("div", { className: "ds-card__body", style: bodyStyle, children: children })), actions && actions.length > 0 && ((0, jsx_runtime_1.jsx)("ul", { className: "ds-card__actions", role: "list", children: actions.map((action, idx) => ((0, jsx_runtime_1.jsx)("li", { className: "ds-card__action-item", children: (0, jsx_runtime_1.jsx)("span", { children: action }) }, idx))) }))] }));
});
exports.Card.displayName = 'Card';
exports.Card.Meta = CardMeta;
//# sourceMappingURL=Card.js.map