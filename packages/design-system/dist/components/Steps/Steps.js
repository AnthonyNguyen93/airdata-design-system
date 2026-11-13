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
exports.Steps = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
function CheckIcon() {
    return ((0, jsx_runtime_1.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M11.667 3.5L5.25 9.917 2.333 7" }) }));
}
function ErrorIcon() {
    return ((0, jsx_runtime_1.jsx)("svg", { width: "14", height: "14", viewBox: "0 0 14 14", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M10.5 3.5L3.5 10.5M3.5 3.5l7 7" }) }));
}
function normalizeSize(size) {
    if (size === 'sm' || size === 'small')
        return 'sm';
    return 'md';
}
function getStatusSrText(status) {
    switch (status) {
        case 'finish':
            return ' (Đã hoàn tất)';
        case 'process':
            return ' (Đang xử lý)';
        case 'error':
            return ' (Lỗi)';
        case 'wait':
        default:
            return ' (Chờ xử lý)';
    }
}
exports.Steps = React.forwardRef(({ current = 0, items = [], direction = 'horizontal', size = 'medium', status: currentStatus = 'process', onChange, className, style, ...restProps }, ref) => {
    const normSize = normalizeSize(size);
    const stepsClasses = [
        'ds-steps',
        `ds-steps--${direction}`,
        `ds-steps--${normSize}`,
        className,
    ]
        .filter(Boolean)
        .join(' ');
    const isInteractive = typeof onChange === 'function';
    return ((0, jsx_runtime_1.jsx)("ol", { ref: ref, className: stepsClasses, style: style, ...restProps, children: items.map((item, index) => {
            let stepStatus = 'wait';
            if (item.status) {
                stepStatus = item.status;
            }
            else if (index < current) {
                stepStatus = 'finish';
            }
            else if (index === current) {
                stepStatus = currentStatus;
            }
            else {
                stepStatus = 'wait';
            }
            const isCurrent = index === current;
            const isClickable = isInteractive && !item.disabled;
            const itemClasses = [
                'ds-steps__item',
                `ds-steps__item--${stepStatus}`,
                isClickable ? 'ds-steps__item--clickable' : '',
                item.disabled ? 'ds-steps__item--disabled' : '',
            ]
                .filter(Boolean)
                .join(' ');
            const srText = getStatusSrText(stepStatus);
            let iconContent;
            if (item.icon) {
                iconContent = item.icon;
            }
            else if (stepStatus === 'finish') {
                iconContent = (0, jsx_runtime_1.jsx)(CheckIcon, {});
            }
            else if (stepStatus === 'error') {
                iconContent = (0, jsx_runtime_1.jsx)(ErrorIcon, {});
            }
            else {
                iconContent = index + 1;
            }
            const isLastItem = index === items.length - 1;
            return ((0, jsx_runtime_1.jsxs)("li", { className: itemClasses, "aria-current": isCurrent ? 'step' : undefined, onClick: isClickable ? () => onChange?.(index) : undefined, children: [!isLastItem && (0, jsx_runtime_1.jsx)("div", { className: "ds-steps__tail", "aria-hidden": "true" }), (0, jsx_runtime_1.jsx)("div", { className: "ds-steps__icon", "aria-hidden": "true", children: iconContent }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-steps__content", children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-steps__title", children: [item.title, item.subTitle && ((0, jsx_runtime_1.jsx)("span", { className: "ds-steps__subtitle", children: item.subTitle })), (0, jsx_runtime_1.jsx)("span", { className: "ds-steps__sr-status", children: srText })] }), item.description && ((0, jsx_runtime_1.jsx)("div", { className: "ds-steps__description", children: item.description }))] })] }, index));
        }) }));
});
exports.Steps.displayName = 'Steps';
//# sourceMappingURL=Steps.js.map