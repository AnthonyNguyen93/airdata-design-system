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
exports.NotificationNotice = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const NoticeInfoIcon = () => ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", className: "ds-notification-notice__icon-svg", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "2", fill: "none" }), (0, jsx_runtime_1.jsx)("path", { d: "M12 16v-4M12 8h.01", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })] }));
const NoticeSuccessIcon = () => ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", className: "ds-notification-notice__icon-svg", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "2", fill: "none" }), (0, jsx_runtime_1.jsx)("path", { d: "M8 12l2.5 2.5L16 9", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" })] }));
const NoticeWarningIcon = () => ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", className: "ds-notification-notice__icon-svg", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "2", fill: "none" }), (0, jsx_runtime_1.jsx)("path", { d: "M12 8v5M12 16h.01", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })] }));
const NoticeErrorIcon = () => ((0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", className: "ds-notification-notice__icon-svg", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "2", fill: "none" }), (0, jsx_runtime_1.jsx)("path", { d: "M15 9l-6 6M9 9l6 6", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round" })] }));
const NoticeCloseIcon = () => ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 14 14", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M2.47 2.47a.75.75 0 011.06 0L7 5.94l3.47-3.47a.75.75 0 111.06 1.06L8.06 7l3.47 3.47a.75.75 0 11-1.06 1.06L7 8.06l-3.47 3.47a.75.75 0 01-1.06-1.06L5.94 7 2.47 3.53a.75.75 0 010-1.06z" }) }));
const NotificationNotice = ({ noticeKey, message, description, btn, duration = 4.5, type = 'open', icon, onClose, onClick, closeIcon, role, 'aria-live': ariaLive, className, style, id, onInternalClose, }) => {
    const noticeRef = React.useRef(null);
    const isHoveredRef = React.useRef(false);
    const isFocusedRef = React.useRef(false);
    const timerRef = React.useRef(null);
    const remainingTimeRef = React.useRef(typeof duration === 'number' && duration > 0 ? duration * 1000 : 0);
    const startTimeRef = React.useRef(Date.now());
    const closedRef = React.useRef(false);
    const handleClose = React.useCallback(() => {
        if (closedRef.current)
            return;
        closedRef.current = true;
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        onClose?.();
        onInternalClose(noticeKey);
    }, [noticeKey, onClose, onInternalClose]);
    const pauseTimer = React.useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
            const elapsed = Date.now() - startTimeRef.current;
            remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
        }
    }, []);
    const resumeTimer = React.useCallback(() => {
        // Only resume if NEITHER hovered NOR focused, and remaining time > 0
        if (!isHoveredRef.current && !isFocusedRef.current && remainingTimeRef.current > 0) {
            startTimeRef.current = Date.now();
            timerRef.current = setTimeout(() => {
                handleClose();
            }, remainingTimeRef.current);
        }
    }, [handleClose]);
    // Handle duration prop changes (e.g. updating same key notice with new duration)
    React.useEffect(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        if (typeof duration === 'number' && duration > 0) {
            remainingTimeRef.current = duration * 1000;
            if (!isHoveredRef.current && !isFocusedRef.current) {
                startTimeRef.current = Date.now();
                timerRef.current = setTimeout(() => {
                    handleClose();
                }, remainingTimeRef.current);
            }
        }
        else {
            // duration is null, undefined, or <= 0 -> persistent, no timer
            remainingTimeRef.current = 0;
        }
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
                timerRef.current = null;
            }
        };
    }, [duration, handleClose]);
    // Unmount cleanup: always clear running timer
    React.useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
                timerRef.current = null;
            }
        };
    }, []);
    const handleMouseEnter = React.useCallback(() => {
        isHoveredRef.current = true;
        pauseTimer();
    }, [pauseTimer]);
    const handleMouseLeave = React.useCallback(() => {
        isHoveredRef.current = false;
        resumeTimer();
    }, [resumeTimer]);
    const handleFocus = React.useCallback(() => {
        isFocusedRef.current = true;
        pauseTimer();
    }, [pauseTimer]);
    const handleBlur = React.useCallback((e) => {
        // CRITICAL: If focus moves between elements within the SAME notice (e.g. between action button and close button),
        // do NOT mark isFocusedRef as false and do NOT resume or restart the timer!
        if (e.relatedTarget && noticeRef.current?.contains(e.relatedTarget)) {
            return;
        }
        isFocusedRef.current = false;
        resumeTimer();
    }, [resumeTimer]);
    // Native DOM event listeners for robust capture across both React and simulated events
    React.useEffect(() => {
        const el = noticeRef.current;
        if (!el)
            return;
        const onMouseEnterNative = () => handleMouseEnter();
        const onMouseLeaveNative = (e) => {
            if (e.relatedTarget && el.contains(e.relatedTarget))
                return;
            handleMouseLeave();
        };
        const onFocusInNative = () => handleFocus();
        const onFocusOutNative = (e) => {
            if (e.relatedTarget && el.contains(e.relatedTarget))
                return;
            handleBlur(e);
        };
        el.addEventListener('mouseenter', onMouseEnterNative);
        el.addEventListener('mouseleave', onMouseLeaveNative);
        el.addEventListener('mouseover', onMouseEnterNative);
        el.addEventListener('mouseout', onMouseLeaveNative);
        el.addEventListener('focusin', onFocusInNative);
        el.addEventListener('focusout', onFocusOutNative);
        return () => {
            el.removeEventListener('mouseenter', onMouseEnterNative);
            el.removeEventListener('mouseleave', onMouseLeaveNative);
            el.removeEventListener('mouseover', onMouseEnterNative);
            el.removeEventListener('mouseout', onMouseLeaveNative);
            el.removeEventListener('focusin', onFocusInNative);
            el.removeEventListener('focusout', onFocusOutNative);
        };
    }, [handleMouseEnter, handleMouseLeave, handleFocus, handleBlur]);
    // Resolve icon
    let resolvedIcon = null;
    if (icon !== false) {
        if (icon) {
            resolvedIcon = icon;
        }
        else if (type === 'info') {
            resolvedIcon = (0, jsx_runtime_1.jsx)(NoticeInfoIcon, {});
        }
        else if (type === 'success') {
            resolvedIcon = (0, jsx_runtime_1.jsx)(NoticeSuccessIcon, {});
        }
        else if (type === 'warning') {
            resolvedIcon = (0, jsx_runtime_1.jsx)(NoticeWarningIcon, {});
        }
        else if (type === 'error') {
            resolvedIcon = (0, jsx_runtime_1.jsx)(NoticeErrorIcon, {});
        }
    }
    const resolvedRole = role || (type === 'error' ? 'alert' : 'status');
    const resolvedAriaLive = ariaLive || (type === 'error' ? 'assertive' : 'polite');
    return ((0, jsx_runtime_1.jsxs)("div", { ref: noticeRef, id: id || `notification-${noticeKey}`, role: resolvedRole, "aria-live": resolvedAriaLive, className: [
            'ds-notification-notice',
            type && `ds-notification-notice--${type}`,
            resolvedIcon && 'ds-notification-notice--with-icon',
            className,
        ]
            .filter(Boolean)
            .join(' '), style: style, onClick: onClick, onMouseEnter: handleMouseEnter, onMouseLeave: handleMouseLeave, onFocus: handleFocus, onBlur: handleBlur, "data-notice-key": noticeKey, children: [resolvedIcon && ((0, jsx_runtime_1.jsx)("div", { className: "ds-notification-notice__icon", children: resolvedIcon })), (0, jsx_runtime_1.jsxs)("div", { className: "ds-notification-notice__content", children: [(0, jsx_runtime_1.jsx)("div", { className: "ds-notification-notice__title", children: message }), description && ((0, jsx_runtime_1.jsx)("div", { className: "ds-notification-notice__description", children: description })), btn && (0, jsx_runtime_1.jsx)("div", { className: "ds-notification-notice__action", children: btn })] }), closeIcon !== false && ((0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": "\u0110\u00F3ng th\u00F4ng b\u00E1o", className: "ds-notification-notice__close-btn", onClick: (e) => {
                    e.stopPropagation();
                    handleClose();
                }, children: closeIcon || (0, jsx_runtime_1.jsx)(NoticeCloseIcon, {}) }))] }));
};
exports.NotificationNotice = NotificationNotice;
//# sourceMappingURL=NotificationNotice.js.map