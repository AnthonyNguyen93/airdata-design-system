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
exports.Collapse = exports.CollapsePanel = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
function ChevronRightIcon() {
    return ((0, jsx_runtime_1.jsx)("svg", { width: "12", height: "12", viewBox: "0 0 12 12", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M4.5 2.5L8 6L4.5 9.5" }) }));
}
function normalizeActiveKeys(keyInput) {
    if (keyInput === undefined || keyInput === null)
        return [];
    if (Array.isArray(keyInput))
        return keyInput;
    return [keyInput];
}
const CollapsePanel = ({ children }) => {
    return (0, jsx_runtime_1.jsx)(jsx_runtime_1.Fragment, { children: children });
};
exports.CollapsePanel = CollapsePanel;
exports.CollapsePanel.displayName = 'CollapsePanel';
exports.Collapse = React.forwardRef(({ items, children, activeKey: controlledActiveKey, defaultActiveKey, onChange, accordion = false, borderless = false, expandIconPosition = 'start', expandIcon, className, style, ...restProps }, ref) => {
    const isControlled = controlledActiveKey !== undefined;
    const [uncontrolledKeys, setUncontrolledKeys] = React.useState(() => normalizeActiveKeys(defaultActiveKey));
    const activeKeys = isControlled ? normalizeActiveKeys(controlledActiveKey) : uncontrolledKeys;
    const baseId = React.useId();
    const handleToggle = (key, disabled) => {
        if (disabled)
            return;
        let nextKeys;
        const isAlreadyActive = activeKeys.includes(key);
        if (accordion) {
            nextKeys = isAlreadyActive ? [] : [key];
        }
        else {
            if (isAlreadyActive) {
                nextKeys = activeKeys.filter((k) => k !== key);
            }
            else {
                nextKeys = [...activeKeys, key];
            }
        }
        if (!isControlled) {
            setUncontrolledKeys(nextKeys);
        }
        const reportedKey = accordion ? (nextKeys[0] !== undefined ? nextKeys[0] : '') : nextKeys;
        onChange?.(reportedKey);
    };
    // Chuẩn hóa danh sách các item từ props items hoặc từ children <Collapse.Panel>
    const normalizedItems = React.useMemo(() => {
        if (items && Array.isArray(items)) {
            return items;
        }
        const extracted = [];
        React.Children.forEach(children, (child, index) => {
            if (React.isValidElement(child)) {
                const itemKey = child.key !== null && child.key !== undefined ? child.key : String(index);
                extracted.push({
                    key: itemKey,
                    label: child.props.header,
                    children: child.props.children,
                    disabled: child.props.disabled,
                    extra: child.props.extra,
                    showArrow: child.props.showArrow,
                    className: child.props.className,
                    style: child.props.style,
                });
            }
        });
        return extracted;
    }, [items, children]);
    const rootClasses = [
        'ds-collapse',
        borderless ? 'ds-collapse--borderless' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');
    return ((0, jsx_runtime_1.jsx)("div", { ref: ref, className: rootClasses, style: style, ...restProps, children: normalizedItems.map((item, index) => {
            const itemKey = item.key !== undefined ? item.key : String(index);
            const isOpen = activeKeys.includes(itemKey);
            const headerId = `collapse-header-${baseId}-${index}`;
            const panelId = `collapse-panel-${baseId}-${index}`;
            const showArrow = item.showArrow !== false;
            const itemClasses = [
                'ds-collapse-item',
                isOpen ? 'ds-collapse-item--active' : '',
                item.disabled ? 'ds-collapse-item--disabled' : '',
                item.className,
            ]
                .filter(Boolean)
                .join(' ');
            const headerButtonClasses = [
                'ds-collapse-header',
                expandIconPosition === 'end' ? 'ds-collapse-header--icon-end' : '',
            ]
                .filter(Boolean)
                .join(' ');
            const arrowClasses = [
                'ds-collapse-arrow',
                isOpen ? 'ds-collapse-arrow--expanded' : '',
            ]
                .filter(Boolean)
                .join(' ');
            return ((0, jsx_runtime_1.jsxs)("div", { className: itemClasses, style: item.style, children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-collapse-header-wrap", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", id: headerId, "aria-expanded": isOpen, "aria-controls": panelId, disabled: item.disabled, className: headerButtonClasses, onClick: () => handleToggle(itemKey, item.disabled), children: [showArrow && ((0, jsx_runtime_1.jsx)("span", { className: arrowClasses, "aria-hidden": "true", children: expandIcon ? (expandIcon({ isOpen, disabled: item.disabled })) : ((0, jsx_runtime_1.jsx)(ChevronRightIcon, {})) })), (0, jsx_runtime_1.jsx)("span", { className: "ds-collapse-title", children: item.label })] }), item.extra && (0, jsx_runtime_1.jsx)("div", { className: "ds-collapse-extra", children: item.extra })] }), (0, jsx_runtime_1.jsx)("div", { id: panelId, role: "region", "aria-labelledby": headerId, hidden: !isOpen, className: `ds-collapse-content ${isOpen ? 'ds-collapse-content--open' : 'ds-collapse-content--closed'}`, children: (0, jsx_runtime_1.jsx)("div", { className: "ds-collapse-content-box", children: item.children }) })] }, itemKey));
        }) }));
});
exports.Collapse.displayName = 'Collapse';
exports.Collapse.Panel = exports.CollapsePanel;
//# sourceMappingURL=Collapse.js.map