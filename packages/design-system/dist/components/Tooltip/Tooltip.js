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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tooltip = Tooltip;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const TooltipContext_1 = require("./TooltipContext");
function Tooltip({ delay = 300, disabled = false, open: controlledOpen, defaultOpen = false, onOpenChange, children, }) {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const isOpen = disabled ? false : (isControlled ? controlledOpen : uncontrolledOpen);
    const triggerRef = React.useRef(null);
    const contentRef = React.useRef(null);
    const contentId = React.useId();
    const delayTimerRef = React.useRef(null);
    const setIsOpen = React.useCallback((nextOpen) => {
        if (disabled && nextOpen)
            return;
        if (!isControlled) {
            setUncontrolledOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
    }, [disabled, isControlled, onOpenChange]);
    const openWithDelay = React.useCallback(() => {
        if (disabled)
            return;
        if (delayTimerRef.current)
            clearTimeout(delayTimerRef.current);
        if (delay <= 0) {
            setIsOpen(true);
        }
        else {
            delayTimerRef.current = setTimeout(() => {
                setIsOpen(true);
            }, delay);
        }
    }, [disabled, delay, setIsOpen]);
    const closeImmediately = React.useCallback(() => {
        if (delayTimerRef.current) {
            clearTimeout(delayTimerRef.current);
            delayTimerRef.current = null;
        }
        setIsOpen(false);
    }, [setIsOpen]);
    React.useEffect(() => {
        return () => {
            if (delayTimerRef.current) {
                clearTimeout(delayTimerRef.current);
            }
        };
    }, []);
    const contextValue = React.useMemo(() => ({
        isOpen,
        setIsOpen,
        triggerRef,
        contentRef,
        contentId,
        delay,
        disabled,
        openWithDelay,
        closeImmediately,
    }), [isOpen, setIsOpen, contentId, delay, disabled, openWithDelay, closeImmediately]);
    return ((0, jsx_runtime_1.jsx)(TooltipContext_1.TooltipContext.Provider, { value: contextValue, children: children }));
}
//# sourceMappingURL=Tooltip.js.map