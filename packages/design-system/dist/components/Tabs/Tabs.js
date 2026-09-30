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
exports.Tabs = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const TabsContext_1 = require("./TabsContext");
exports.Tabs = React.forwardRef(function Tabs({ value: controlledValue, defaultValue, onValueChange, orientation = 'horizontal', activationMode = 'automatic', size = 'md', children, className, ...rest }, ref) {
    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? '');
    const currentValue = isControlled ? controlledValue : uncontrolledValue;
    const [focusedValue, setFocusedValue] = React.useState(currentValue);
    const reactId = React.useId();
    // Strip colons from React 18 useId for clean HTML-safe IDs
    const baseId = `ds-tabs-${reactId.replace(/:/g, '')}`;
    const tabsRef = React.useRef([]);
    const registerTab = React.useCallback((item) => {
        const existingIndex = tabsRef.current.findIndex((t) => t.value === item.value);
        if (existingIndex >= 0) {
            tabsRef.current[existingIndex] = item;
        }
        else {
            tabsRef.current.push(item);
        }
        // Set initial value if neither value nor defaultValue was set
        setUncontrolledValue((prev) => (prev ? prev : item.value));
    }, []);
    const unregisterTab = React.useCallback((val) => {
        tabsRef.current = tabsRef.current.filter((t) => t.value !== val);
    }, []);
    const setValue = React.useCallback((newValue) => {
        if (!isControlled) {
            setUncontrolledValue(newValue);
        }
        setFocusedValue(newValue);
        onValueChange?.(newValue);
    }, [isControlled, onValueChange]);
    const getTabTriggerId = React.useCallback((val) => `${baseId}-tab-${val}`, [baseId]);
    const getTabPanelId = React.useCallback((val) => `${baseId}-panel-${val}`, [baseId]);
    const contextValue = React.useMemo(() => ({
        value: currentValue,
        setValue,
        focusedValue,
        setFocusedValue,
        orientation,
        activationMode,
        size,
        baseId,
        registerTab,
        unregisterTab,
        getTabTriggerId,
        getTabPanelId,
    }), [
        currentValue,
        setValue,
        focusedValue,
        orientation,
        activationMode,
        size,
        baseId,
        registerTab,
        unregisterTab,
        getTabTriggerId,
        getTabPanelId,
    ]);
    return ((0, jsx_runtime_1.jsx)(TabsContext_1.TabsContext.Provider, { value: contextValue, children: (0, jsx_runtime_1.jsx)("div", { ref: ref, className: (0, clsx_1.default)('ds-tabs', `ds-tabs--${orientation}`, `ds-tabs--${size}`, className), "data-orientation": orientation, ...rest, children: children }) }));
});
exports.Tabs.displayName = 'Tabs';
//# sourceMappingURL=Tabs.js.map