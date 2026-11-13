"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Descriptions = exports.DescriptionsItem = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const DescriptionsItem = () => null;
exports.DescriptionsItem = DescriptionsItem;
exports.DescriptionsItem.displayName = 'DescriptionsItem';
exports.Descriptions = react_1.default.forwardRef(({ title, extra, layout = 'horizontal', size = 'medium', bordered = false, column = 3, colon = true, items, children, className, style, ...rest }, ref) => {
    // 1. Gather all items either from `items` prop or React children
    const resolvedItems = [];
    if (items && items.length > 0) {
        items.forEach((item, index) => {
            resolvedItems.push({
                key: item.key ?? `item-${index}`,
                label: item.label,
                span: Math.max(1, Math.min(item.span ?? 1, column)),
                children: item.children,
                className: item.className,
                style: item.style,
            });
        });
    }
    else if (children) {
        react_1.default.Children.forEach(children, (child, index) => {
            if (!react_1.default.isValidElement(child))
                return;
            const childProps = child.props;
            resolvedItems.push({
                key: child.key ?? `child-${index}`,
                label: childProps.label,
                span: Math.max(1, Math.min(childProps.span ?? 1, column)),
                children: childProps.children,
                className: childProps.className,
                style: childProps.style,
            });
        });
    }
    // 2. Chunk items into rows respecting column limit
    const rows = [];
    let currentRow = [];
    let currentSpan = 0;
    resolvedItems.forEach((item) => {
        if (currentSpan + item.span > column) {
            if (currentRow.length > 0) {
                rows.push(currentRow);
                currentRow = [];
                currentSpan = 0;
            }
        }
        currentRow.push(item);
        currentSpan += item.span;
        if (currentSpan >= column) {
            rows.push(currentRow);
            currentRow = [];
            currentSpan = 0;
        }
    });
    if (currentRow.length > 0) {
        // Expand last item of last row to fill remaining columns if needed
        const lastItem = currentRow[currentRow.length - 1];
        const remainingSpan = column - currentSpan;
        if (remainingSpan > 0 && lastItem) {
            lastItem.span += remainingSpan;
        }
        rows.push(currentRow);
    }
    // 3. Class names
    const sizeClass = size === 'small' ? 'ds-descriptions--sm' : 'ds-descriptions--md';
    const layoutClass = `ds-descriptions--${layout}`;
    const borderedClass = bordered ? 'ds-descriptions--bordered' : '';
    const rootClasses = ['ds-descriptions', sizeClass, layoutClass, borderedClass, className]
        .filter(Boolean)
        .join(' ');
    const showColon = colon && layout === 'horizontal' && !bordered;
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: rootClasses, style: style, ...rest, children: [(title || extra) && ((0, jsx_runtime_1.jsxs)("div", { className: "ds-descriptions__header", children: [title && (0, jsx_runtime_1.jsx)("div", { className: "ds-descriptions__title", children: title }), extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-descriptions__extra", children: extra })] })), (0, jsx_runtime_1.jsx)("dl", { className: "ds-descriptions__view", children: rows.map((row, rowIndex) => ((0, jsx_runtime_1.jsx)("div", { className: "ds-descriptions__row", children: row.map((item) => {
                        const itemWidthPercent = `${(item.span / column) * 100}%`;
                        const itemClasses = ['ds-descriptions__item', item.className]
                            .filter(Boolean)
                            .join(' ');
                        const labelClasses = [
                            'ds-descriptions__item-label',
                            showColon ? 'ds-descriptions__item-label--colon' : '',
                        ]
                            .filter(Boolean)
                            .join(' ');
                        return ((0, jsx_runtime_1.jsxs)("div", { className: itemClasses, style: {
                                flex: `0 0 ${itemWidthPercent}`,
                                maxWidth: itemWidthPercent,
                                ...item.style,
                            }, children: [item.label !== undefined && item.label !== null && ((0, jsx_runtime_1.jsx)("dt", { className: labelClasses, children: item.label })), (0, jsx_runtime_1.jsx)("dd", { className: "ds-descriptions__item-content", children: item.children })] }, item.key));
                    }) }, `row-${rowIndex}`))) })] }));
});
exports.Descriptions.displayName = 'Descriptions';
exports.Descriptions.Item = exports.DescriptionsItem;
//# sourceMappingURL=Descriptions.js.map