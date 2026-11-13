"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Timeline = exports.TimelineItem = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const STATUS_TEXT_MAP = {
    completed: 'Hoàn thành',
    'in-progress': 'Đang xử lý',
    pending: 'Chờ duyệt',
    warning: 'Cần chú ý',
    failed: 'Không thành công',
};
const TimelineItem = () => null;
exports.TimelineItem = TimelineItem;
exports.TimelineItem.displayName = 'TimelineItem';
exports.Timeline = react_1.default.forwardRef(({ mode = 'left', pending = false, pendingDot, reverse = false, items, children, className, style, ...rest }, ref) => {
    // 1. Gather all items
    const rawItems = [];
    if (items && items.length > 0) {
        items.forEach((item, index) => {
            rawItems.push({
                ...item,
                key: item.key ?? `item-${index}`,
            });
        });
    }
    else if (children) {
        react_1.default.Children.forEach(children, (child, index) => {
            if (!react_1.default.isValidElement(child))
                return;
            const childProps = child.props;
            rawItems.push({
                ...childProps,
                key: child.key ?? `child-${index}`,
            });
        });
    }
    if (pending) {
        const pendingContent = typeof pending === 'boolean' ? 'Đang cập nhật tiếp theo...' : pending;
        rawItems.push({
            key: 'timeline-pending-item',
            color: 'gray',
            dot: pendingDot,
            status: 'pending',
            children: pendingContent,
        });
    }
    const resolvedItems = reverse ? [...rawItems].reverse() : rawItems;
    // 2. Class names
    const modeClass = `ds-timeline--${mode}`;
    const rootClasses = ['ds-timeline', modeClass, className].filter(Boolean).join(' ');
    return ((0, jsx_runtime_1.jsx)("ul", { ref: ref, className: rootClasses, style: style, role: "list", ...rest, children: resolvedItems.map((item, index) => {
            const isLast = index === resolvedItems.length - 1;
            const computedPosition = item.position ??
                (mode === 'alternate'
                    ? index % 2 === 0
                        ? 'left'
                        : 'right'
                    : mode === 'right'
                        ? 'right'
                        : 'left');
            const color = item.color ?? (item.status === 'failed' ? 'error' : item.status === 'completed' ? 'success' : item.status === 'warning' ? 'warning' : 'primary');
            const isStandardColor = ['primary', 'success', 'warning', 'error', 'gray'].includes(color);
            const headClasses = [
                'ds-timeline__item-head',
                item.dot ? 'ds-timeline__item-head--custom' : '',
                isStandardColor ? `ds-timeline__item-head--${color}` : '',
            ]
                .filter(Boolean)
                .join(' ');
            const headStyle = isStandardColor
                ? {}
                : { borderColor: color, color };
            const itemClasses = [
                'ds-timeline__item',
                isLast ? 'ds-timeline__item--last' : '',
                `ds-timeline__item--${computedPosition}`,
                item.className,
            ]
                .filter(Boolean)
                .join(' ');
            const statusText = item.statusText ?? (item.status ? STATUS_TEXT_MAP[item.status] : null);
            return ((0, jsx_runtime_1.jsxs)("li", { className: itemClasses, style: item.style, children: [(0, jsx_runtime_1.jsx)("div", { className: "ds-timeline__item-tail", "aria-hidden": "true" }), (0, jsx_runtime_1.jsx)("div", { className: headClasses, style: headStyle, "aria-hidden": "true", children: item.dot }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-timeline__item-content", children: [item.label && ((0, jsx_runtime_1.jsx)("div", { className: "ds-timeline__item-label", children: item.label })), (0, jsx_runtime_1.jsxs)("div", { children: [item.children, statusText && ((0, jsx_runtime_1.jsx)("span", { className: `ds-timeline__status-badge ds-timeline__status-badge--${item.status ?? 'pending'}`, "aria-label": `Trạng thái: ${statusText}`, children: statusText }))] })] })] }, item.key));
        }) }));
});
exports.Timeline.displayName = 'Timeline';
exports.Timeline.Item = exports.TimelineItem;
//# sourceMappingURL=Timeline.js.map