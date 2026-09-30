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
exports.TabsList = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const TabsContext_1 = require("./TabsContext");
exports.TabsList = React.forwardRef(function TabsList({ children, 'aria-label': ariaLabel, className, onKeyDown, ...rest }, forwardedRef) {
    const { orientation, activationMode, setValue, setFocusedValue, size } = (0, TabsContext_1.useTabsContext)();
    const internalRef = React.useRef(null);
    const handleRef = (node) => {
        internalRef.current = node;
        if (typeof forwardedRef === 'function') {
            forwardedRef(node);
        }
        else if (forwardedRef) {
            forwardedRef.current = node;
        }
    };
    const handleKeyDown = (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented)
            return;
        const list = internalRef.current;
        if (!list)
            return;
        const tabs = Array.from(list.querySelectorAll('[role="tab"]:not([disabled])'));
        if (tabs.length === 0)
            return;
        const activeElement = document.activeElement;
        const currentIndex = tabs.findIndex((tab) => tab === activeElement);
        let nextIndex = -1;
        if (orientation === 'horizontal') {
            if (event.key === 'ArrowRight') {
                nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % tabs.length;
            }
            else if (event.key === 'ArrowLeft') {
                nextIndex = currentIndex === -1 ? tabs.length - 1 : (currentIndex - 1 + tabs.length) % tabs.length;
            }
        }
        else {
            if (event.key === 'ArrowDown') {
                nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % tabs.length;
            }
            else if (event.key === 'ArrowUp') {
                nextIndex = currentIndex === -1 ? tabs.length - 1 : (currentIndex - 1 + tabs.length) % tabs.length;
            }
        }
        if (event.key === 'Home') {
            nextIndex = 0;
        }
        else if (event.key === 'End') {
            nextIndex = tabs.length - 1;
        }
        if (nextIndex >= 0) {
            event.preventDefault();
            const targetTab = tabs[nextIndex];
            const targetValue = targetTab.getAttribute('data-value');
            if (!targetValue)
                return;
            targetTab.focus();
            setFocusedValue(targetValue);
            if (activationMode === 'automatic') {
                setValue(targetValue);
            }
        }
    };
    return ((0, jsx_runtime_1.jsx)("div", { ref: handleRef, role: "tablist", "aria-label": ariaLabel, "aria-orientation": orientation, className: (0, clsx_1.default)('ds-tabs__list', `ds-tabs__list--${orientation}`, `ds-tabs__list--${size}`, className), onKeyDown: handleKeyDown, ...rest, children: children }));
});
exports.TabsList.displayName = 'TabsList';
//# sourceMappingURL=TabsList.js.map