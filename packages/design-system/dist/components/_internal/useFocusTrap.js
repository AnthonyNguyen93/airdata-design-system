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
exports.useFocusTrap = useFocusTrap;
const React = __importStar(require("react"));
const FOCUSABLE_SELECTOR = 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable]';
function useFocusTrap({ enabled, containerRef, initialFocusRef, returnFocusRef, }) {
    const previousActiveElement = React.useRef(null);
    React.useEffect(() => {
        if (!enabled)
            return;
        if (typeof document !== 'undefined') {
            previousActiveElement.current = document.activeElement;
        }
        const timer = setTimeout(() => {
            if (initialFocusRef?.current) {
                initialFocusRef.current.focus();
            }
            else if (containerRef.current) {
                const focusable = containerRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
                if (focusable.length > 0) {
                    focusable[0].focus();
                }
                else {
                    containerRef.current.focus();
                }
            }
        }, 16);
        function handleKeyDown(event) {
            if (event.key !== 'Tab' || !containerRef.current)
                return;
            const focusable = Array.from(containerRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(el => el.offsetParent !== null || el === document.activeElement);
            if (focusable.length === 0) {
                event.preventDefault();
                return;
            }
            const firstEl = focusable[0];
            const lastEl = focusable[focusable.length - 1];
            if (event.shiftKey) {
                if (document.activeElement === firstEl || document.activeElement === containerRef.current) {
                    event.preventDefault();
                    lastEl.focus();
                }
            }
            else {
                if (document.activeElement === lastEl) {
                    event.preventDefault();
                    firstEl.focus();
                }
            }
        }
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('keydown', handleKeyDown);
            const restoreTarget = returnFocusRef?.current || previousActiveElement.current;
            if (restoreTarget && typeof restoreTarget.focus === 'function') {
                setTimeout(() => {
                    try {
                        restoreTarget.focus();
                    }
                    catch {
                        // Ignore focus failures on unmounted elements
                    }
                }, 0);
            }
        };
    }, [enabled, containerRef, initialFocusRef, returnFocusRef]);
}
//# sourceMappingURL=useFocusTrap.js.map