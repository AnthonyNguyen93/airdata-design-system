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
exports.Avatar = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const DefaultUserIcon = () => ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", width: "60%", height: "60%", fill: "currentColor", "aria-hidden": "true", style: { display: 'block' }, children: (0, jsx_runtime_1.jsx)("path", { d: "M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" }) }));
/**
 * Trích xuất initials tiếng Việt và đa ngữ:
 * - Chuỗi ngắn <= 3 ký tự: giữ nguyên chữ in hoa (vd: "AN", "ĐA").
 * - Họ và tên đầy đủ: lấy chữ cái đầu của từ đầu tiên và từ cuối cùng (vd: "Nguyễn Văn A" -> "NA").
 */
function extractInitials(name) {
    const trimmed = name.trim();
    if (!trimmed)
        return '';
    if (trimmed.length <= 3)
        return trimmed.toUpperCase();
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }
    const first = words[0][0];
    const last = words[words.length - 1][0];
    return (first + last).toUpperCase();
}
exports.Avatar = React.forwardRef(({ size = 'medium', shape = 'circle', src, srcSet, alt, icon, initials, badge = 'none', count = 0, onError, children, className, style, 'aria-label': ariaLabel, ...restProps }, ref) => {
    const [hasImageError, setHasImageError] = React.useState(false);
    // Reset error state khi src thay đổi
    React.useEffect(() => {
        setHasImageError(false);
    }, [src]);
    const handleImageError = (e) => {
        const suppressFallback = onError?.(e);
        if (suppressFallback !== false) {
            setHasImageError(true);
        }
    };
    // Xác định kích thước và custom style
    const isCustomSize = typeof size === 'number' || size === 'custom';
    const customPixelSize = typeof size === 'number' ? size : 64;
    const sizeClass = !isCustomSize
        ? `ds-avatar--${size}`
        : undefined;
    const shapeClass = `ds-avatar--${shape}`;
    const customStyles = isCustomSize
        ? {
            width: customPixelSize,
            height: customPixelSize,
            fontSize: Math.max(12, Math.floor(customPixelSize * 0.4)),
            ...style,
        }
        : { ...style };
    // Phân loại nội dung hiển thị: Ảnh > Initials/Text > Icon > Default SVG
    const canRenderImage = Boolean(src) && !hasImageError;
    const computedInitials = initials || (typeof children === 'string' ? extractInitials(children) : undefined);
    const isTextAvatar = !canRenderImage && Boolean(computedInitials);
    // Accessible name: phân biệt ảnh trang trí với ảnh có nghĩa
    const effectiveAccessibleName = alt || ariaLabel;
    const isDecorative = !effectiveAccessibleName;
    // Badge formatting
    const displayCount = typeof count === 'number' && count > 99 ? '99+' : count;
    const avatarNode = ((0, jsx_runtime_1.jsx)("span", { ref: ref, className: [
            'ds-avatar',
            sizeClass,
            shapeClass,
            isTextAvatar ? 'ds-avatar--text' : undefined,
            className,
        ]
            .filter(Boolean)
            .join(' '), style: customStyles, role: isDecorative ? undefined : 'img', "aria-label": isDecorative ? undefined : effectiveAccessibleName, "aria-hidden": isDecorative ? 'true' : undefined, ...restProps, children: canRenderImage ? ((0, jsx_runtime_1.jsx)("img", { src: src, srcSet: srcSet, alt: effectiveAccessibleName || '', onError: handleImageError, className: "ds-avatar__image" })) : computedInitials ? ((0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__text", children: computedInitials })) : icon ? ((0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__icon", children: icon })) : children ? ((0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__icon", children: children })) : ((0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__icon", children: (0, jsx_runtime_1.jsx)(DefaultUserIcon, {}) })) }));
    // Nếu không có badge, trả về avatarNode trực tiếp
    if (badge === 'none') {
        return avatarNode;
    }
    // Nếu có badge (dot hoặc numeric), bọc trong wrapper có anchor
    return ((0, jsx_runtime_1.jsxs)("span", { className: "ds-avatar-wrapper", children: [avatarNode, badge === 'dot' && ((0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__badge", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__badge-dot" }) })), badge === 'numeric' && ((0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__badge", "aria-label": `${count} thông báo`, children: (0, jsx_runtime_1.jsx)("span", { className: "ds-avatar__badge-numeric", children: displayCount }) }))] }));
});
exports.Avatar.displayName = 'Avatar';
//# sourceMappingURL=Avatar.js.map