"use strict";
'use client';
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
exports.TabsTrigger = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const TabsContext_1 = require("./TabsContext");
exports.TabsTrigger = React.forwardRef(function TabsTrigger({ value, disabled = false, icon, children, className, onClick, onKeyDown, ...rest }, forwardedRef) {
    const { value: activeValue, setValue, focusedValue, orientation, activationMode, size, registerTab, unregisterTab, getTabTriggerId, getTabPanelId, } = (0, TabsContext_1.useTabsContext)();
    const isSelected = activeValue === value;
    const isFocused = focusedValue === value;
    // Roving tabindex:
    // In manual mode, focusedValue has tabIndex=0 (falling back to isSelected if focusedValue is not yet set).
    // In automatic mode, isSelected has tabIndex=0.
    const effectiveFocused = focusedValue || activeValue;
    const hasTabIndexZero = activationMode === 'manual'
        ? (effectiveFocused ? value === effectiveFocused : isSelected)
        : isSelected;
    const tabIndex = disabled ? -1 : hasTabIndexZero ? 0 : -1;
    const triggerId = getTabTriggerId(value);
    const panelId = getTabPanelId(value);
    const buttonRef = React.useRef(null);
    const handleRef = (node) => {
        buttonRef.current = node;
        if (typeof forwardedRef === 'function') {
            forwardedRef(node);
        }
        else if (forwardedRef) {
            forwardedRef.current = node;
        }
    };
    React.useEffect(() => {
        registerTab({ value, disabled, element: buttonRef.current });
        return () => {
            unregisterTab(value);
        };
    }, [value, disabled, registerTab, unregisterTab]);
    const handleClick = (event) => {
        onClick?.(event);
        if (event.defaultPrevented || disabled)
            return;
        setValue(value);
    };
    const handleKeyDown = (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled)
            return;
        if (activationMode === 'manual' && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            setValue(value);
        }
    };
    return ((0, jsx_runtime_1.jsxs)("button", { ref: handleRef, type: "button", role: "tab", id: triggerId, "aria-selected": isSelected, "aria-controls": panelId, "aria-disabled": disabled || undefined, disabled: disabled, tabIndex: tabIndex, "data-value": value, className: (0, clsx_1.default)('ds-tabs__trigger', `ds-tabs__trigger--${orientation}`, `ds-tabs__trigger--${size}`, isSelected && 'ds-tabs__trigger--active', className), onClick: handleClick, onKeyDown: handleKeyDown, ...rest, children: [icon && ((0, jsx_runtime_1.jsx)("span", { className: "ds-tabs__trigger-icon", "aria-hidden": "true", children: icon })), (0, jsx_runtime_1.jsx)("span", { className: "ds-tabs__trigger-label", children: children })] }));
});
exports.TabsTrigger.displayName = 'TabsTrigger';
//# sourceMappingURL=TabsTrigger.js.map