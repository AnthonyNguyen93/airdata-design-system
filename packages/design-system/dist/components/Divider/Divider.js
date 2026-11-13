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
exports.Divider = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
exports.Divider = React.forwardRef(function Divider({ type = 'horizontal', dashed = false, orientation = 'center', orientationMargin, plain = false, className, style, children, role = 'separator', ...rest }, ref) {
    const hasChildren = children !== undefined && children !== null && children !== '';
    const isHorizontal = type === 'horizontal';
    const showText = isHorizontal && hasChildren;
    const orientationClass = showText ? `ds-divider--with-text-${orientation}` : undefined;
    const customStyle = { ...style };
    if (showText && orientationMargin !== undefined) {
        if (orientation === 'left') {
            customStyle['--ds-divider-margin-left'] = typeof orientationMargin === 'number' ? `${orientationMargin}px` : orientationMargin;
        }
        else if (orientation === 'right') {
            customStyle['--ds-divider-margin-right'] = typeof orientationMargin === 'number' ? `${orientationMargin}px` : orientationMargin;
        }
    }
    return ((0, jsx_runtime_1.jsx)("div", { ref: ref, role: role, "aria-orientation": type, className: (0, clsx_1.default)('ds-divider', `ds-divider--${type}`, {
            'ds-divider--dashed': dashed,
            'ds-divider--with-text': showText,
            'ds-divider--plain': plain,
        }, orientationClass, className), style: customStyle, ...rest, children: showText && (0, jsx_runtime_1.jsx)("span", { className: "ds-divider__text", children: children }) }));
});
exports.Divider.displayName = 'Divider';
//# sourceMappingURL=Divider.js.map