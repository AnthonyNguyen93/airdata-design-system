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
exports.Skeleton = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
// Skeleton.Button
const SkeletonButton = ({ active = true, block = false, size = 'default', shape = 'default', className, style, }) => {
    return ((0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton', { 'ds-skeleton--active': active }, className), style: style, children: (0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton__element', 'ds-skeleton__button', `ds-skeleton__button--${size}`, `ds-skeleton__button--${shape}`, { 'ds-skeleton__button--block': block }) }) }));
};
SkeletonButton.displayName = 'Skeleton.Button';
// Skeleton.Avatar
const SkeletonAvatar = ({ active = true, shape = 'circle', size = 'default', className, style, }) => {
    const isCustomSize = typeof size === 'number';
    const sizeStyle = isCustomSize
        ? { width: size, height: size, lineHeight: `${size}px` }
        : {};
    return ((0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton', { 'ds-skeleton--active': active }, className), style: style, children: (0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton__element', 'ds-skeleton__avatar', `ds-skeleton__avatar--${shape}`, !isCustomSize && `ds-skeleton__avatar--${size}`), style: sizeStyle }) }));
};
SkeletonAvatar.displayName = 'Skeleton.Avatar';
// Skeleton.Input
const SkeletonInput = ({ active = true, block = false, size = 'default', className, style, }) => {
    return ((0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton', { 'ds-skeleton--active': active }, className), style: style, children: (0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton__element', 'ds-skeleton__input', `ds-skeleton__input--${size}`, { 'ds-skeleton__input--block': block }) }) }));
};
SkeletonInput.displayName = 'Skeleton.Input';
// Skeleton.Image
const SkeletonImage = ({ active = true, className, style, }) => {
    return ((0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton', { 'ds-skeleton--active': active }, className), style: style, children: (0, jsx_runtime_1.jsx)("span", { className: "ds-skeleton__element ds-skeleton__image", children: (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 1024 1024", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M960 896H64c-17.7 0-32-14.3-32-32V160c0-17.7 14.3-32 32-32h896c17.7 0 32 14.3 32 32v704c0 17.7-14.3 32-32 32zM96 200v492.2l141.2-141.2c12.5-12.5 32.8-12.5 45.3 0L576 844.5V200H96zm832 624V200H640v553.4l-117.5-117.5c-12.5-12.5-32.8-12.5-45.3 0L356.7 756.4 466.8 824H928zM304 400c44.2 0 80-35.8 80-80s-35.8-80-80-80-80 35.8-80 80 35.8 80 80 80z" }) }) }) }));
};
SkeletonImage.displayName = 'Skeleton.Image';
// Skeleton.Node
const SkeletonNode = ({ active = true, children, className, style, }) => {
    return ((0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton', { 'ds-skeleton--active': active }, className), style: style, children: (0, jsx_runtime_1.jsx)("span", { className: "ds-skeleton__element ds-skeleton__node", children: children }) }));
};
SkeletonNode.displayName = 'Skeleton.Node';
exports.Skeleton = React.forwardRef(function Skeleton({ active = true, loading = true, avatar = false, title = true, paragraph = true, children, className, ...rest }, ref) {
    if (!loading) {
        return (0, jsx_runtime_1.jsx)(jsx_runtime_1.Fragment, { children: children });
    }
    const hasAvatar = Boolean(avatar);
    const hasTitle = Boolean(title);
    const hasParagraph = Boolean(paragraph);
    // Resolve avatar props
    const avatarProps = typeof avatar === 'object' ? avatar : {};
    const avatarShape = avatarProps.shape ?? 'circle';
    const avatarSize = avatarProps.size ?? 'default';
    // Resolve title props
    const titleProps = typeof title === 'object' ? title : {};
    const titleWidth = titleProps.width;
    // Resolve paragraph props
    const paragraphProps = typeof paragraph === 'object' ? paragraph : {};
    const rowCount = paragraphProps.rows ?? 3;
    const paragraphWidths = paragraphProps.width;
    const rows = [];
    for (let i = 0; i < rowCount; i++) {
        let width;
        if (Array.isArray(paragraphWidths)) {
            width = paragraphWidths[i];
        }
        else if (i === rowCount - 1 && paragraphWidths === undefined) {
            // default last row has 62% width
            width = undefined;
        }
        else {
            width = paragraphWidths;
        }
        rows.push((0, jsx_runtime_1.jsx)("li", { style: width !== undefined ? { width: typeof width === 'number' ? `${width}px` : width } : undefined }, i));
    }
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, role: "status", "aria-busy": "true", "aria-live": "polite", className: (0, clsx_1.default)('ds-skeleton', {
            'ds-skeleton--active': active,
            'ds-skeleton--with-avatar': hasAvatar,
        }, className), ...rest, children: [hasAvatar && ((0, jsx_runtime_1.jsx)("div", { className: "ds-skeleton__header", children: (0, jsx_runtime_1.jsx)("span", { className: (0, clsx_1.default)('ds-skeleton__avatar', `ds-skeleton__avatar--${avatarShape}`, typeof avatarSize === 'string' && `ds-skeleton__avatar--${avatarSize}`, avatarProps.className), style: typeof avatarSize === 'number'
                        ? { width: avatarSize, height: avatarSize, lineHeight: `${avatarSize}px`, ...avatarProps.style }
                        : avatarProps.style }) })), (hasTitle || hasParagraph) && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-skeleton__content", children: [hasTitle && ((0, jsx_runtime_1.jsx)("h3", { className: (0, clsx_1.default)('ds-skeleton__title', titleProps.className), style: titleWidth !== undefined
                            ? { width: typeof titleWidth === 'number' ? `${titleWidth}px` : titleWidth, ...titleProps.style }
                            : titleProps.style })), hasParagraph && ((0, jsx_runtime_1.jsx)("ul", { className: (0, clsx_1.default)('ds-skeleton__paragraph', paragraphProps.className), style: paragraphProps.style, children: rows }))] }))] }));
});
exports.Skeleton.displayName = 'Skeleton';
exports.Skeleton.Button = SkeletonButton;
exports.Skeleton.Avatar = SkeletonAvatar;
exports.Skeleton.Input = SkeletonInput;
exports.Skeleton.Image = SkeletonImage;
exports.Skeleton.Node = SkeletonNode;
//# sourceMappingURL=Skeleton.js.map