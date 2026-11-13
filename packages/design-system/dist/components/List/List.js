"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.List = exports.ListItem = exports.ListItemMeta = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const Empty_1 = require("../Empty");
const ListItemMeta = ({ avatar, title, description, className, style, }) => {
    const metaClasses = ['ds-list__item-meta', className].filter(Boolean).join(' ');
    return ((0, jsx_runtime_1.jsxs)("div", { className: metaClasses, style: style, children: [avatar && (0, jsx_runtime_1.jsx)("div", { className: "ds-list__item-meta-avatar", children: avatar }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-list__item-meta-content", children: [title && (0, jsx_runtime_1.jsx)("h4", { className: "ds-list__item-meta-title", children: title }), description && ((0, jsx_runtime_1.jsx)("div", { className: "ds-list__item-meta-description", children: description }))] })] }));
};
exports.ListItemMeta = ListItemMeta;
exports.ListItemMeta.displayName = 'ListItemMeta';
const ListItem = ({ actions, extra, children, className, ...rest }) => {
    const itemClasses = ['ds-list__item', className].filter(Boolean).join(' ');
    const actionsNode = actions && actions.length > 0 ? ((0, jsx_runtime_1.jsx)("ul", { className: "ds-list__item-actions", role: "list", children: actions.map((action, i) => ((0, jsx_runtime_1.jsxs)("li", { className: "ds-list__item-action", children: [action, i < actions.length - 1 && ((0, jsx_runtime_1.jsx)("span", { className: "ds-list__item-action-split", "aria-hidden": "true" }))] }, `action-${i}`))) })) : null;
    return ((0, jsx_runtime_1.jsxs)("li", { className: itemClasses, ...rest, children: [(0, jsx_runtime_1.jsx)("div", { className: "ds-list__item-main", children: children }), actionsNode, extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-list__item-extra", children: extra })] }));
};
exports.ListItem = ListItem;
exports.ListItem.displayName = 'ListItem';
exports.ListItem.Meta = exports.ListItemMeta;
exports.List = react_1.default.forwardRef(({ dataSource, renderItem, header, footer, loadMore, bordered = false, split = true, size = 'large', loading = false, emptyText, children, className, style, ...rest }, ref) => {
    const sizeClass = size === 'small'
        ? 'ds-list--sm'
        : size === 'medium'
            ? 'ds-list--md'
            : 'ds-list--lg';
    const rootClasses = [
        'ds-list',
        sizeClass,
        bordered ? 'ds-list--bordered' : '',
        split ? 'ds-list--split' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');
    let content = null;
    if (dataSource && dataSource.length > 0 && renderItem) {
        content = ((0, jsx_runtime_1.jsx)("ul", { className: "ds-list__items", role: "list", children: dataSource.map((item, index) => ((0, jsx_runtime_1.jsx)(react_1.default.Fragment, { children: renderItem(item, index) }, index))) }));
    }
    else if (children) {
        content = ((0, jsx_runtime_1.jsx)("ul", { className: "ds-list__items", role: "list", children: children }));
    }
    else {
        content = ((0, jsx_runtime_1.jsx)("div", { className: "ds-list__empty", children: emptyText ?? (0, jsx_runtime_1.jsx)(Empty_1.Empty, { description: "Ch\u01B0a c\u00F3 d\u1EEF li\u1EC7u" }) }));
    }
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, className: rootClasses, style: style, ...rest, children: [header && (0, jsx_runtime_1.jsx)("div", { className: "ds-list__header", children: header }), content, footer && (0, jsx_runtime_1.jsx)("div", { className: "ds-list__footer", children: footer }), loadMore && (0, jsx_runtime_1.jsx)("div", { className: "ds-list__loadmore", children: loadMore })] }));
});
exports.List.displayName = 'List';
exports.List.Item = exports.ListItem;
//# sourceMappingURL=List.js.map