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
exports.notification = void 0;
exports.useNotification = useNotification;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const client_1 = require("react-dom/client");
const NotificationContainer_1 = require("./NotificationContainer");
let noticeKeyCounter = 0;
let globalNotices = [];
let globalRoot = null;
let globalRootElement = null;
function renderGlobalContainer() {
    if (typeof document === 'undefined')
        return;
    if (!globalRootElement) {
        globalRootElement = document.createElement('div');
        globalRootElement.id = 'ds-notification-root';
        document.body.appendChild(globalRootElement);
    }
    if (!globalRoot) {
        globalRoot = (0, client_1.createRoot)(globalRootElement);
    }
    globalRoot.render((0, jsx_runtime_1.jsx)(NotificationContainer_1.NotificationContainer, { notices: [...globalNotices], onCloseNotice: exports.notification.close }));
}
function openNotice(args, type = 'open') {
    noticeKeyCounter += 1;
    const key = args.key || `notice_${Date.now()}_${noticeKeyCounter}`;
    let safeOnClose = args.onClose;
    if (args.onClose) {
        let closed = false;
        safeOnClose = () => {
            if (!closed) {
                closed = true;
                args.onClose?.();
            }
        };
    }
    const noticeItem = {
        ...args,
        key,
        type: args.type || type,
        onClose: safeOnClose,
    };
    const existingIndex = globalNotices.findIndex((n) => n.key === key);
    if (existingIndex >= 0) {
        // In-place update preserving stable identifier and existing configuration
        globalNotices[existingIndex] = {
            ...globalNotices[existingIndex],
            ...noticeItem,
            onClose: safeOnClose || globalNotices[existingIndex].onClose,
        };
    }
    else {
        globalNotices.push(noticeItem);
    }
    renderGlobalContainer();
}
exports.notification = {
    open: (args) => openNotice(args, args.type || 'open'),
    info: (args) => openNotice(args, 'info'),
    success: (args) => openNotice(args, 'success'),
    warning: (args) => openNotice(args, 'warning'),
    error: (args) => openNotice(args, 'error'),
    close: (key) => {
        const item = globalNotices.find((n) => n.key === key);
        if (item) {
            item.onClose?.();
            globalNotices = globalNotices.filter((n) => n.key !== key);
            renderGlobalContainer();
        }
    },
    destroy: () => {
        const toClose = [...globalNotices];
        globalNotices = [];
        toClose.forEach((n) => n.onClose?.());
        if (globalRoot && globalRootElement) {
            globalRoot.render(null);
            globalRootElement.remove();
            globalRootElement = null;
            globalRoot = null;
        }
    },
};
/**
 * React Hook for scoped Notifications within a React component subtree.
 * Returns [api, contextHolder].
 */
function useNotification() {
    const [localNotices, setLocalNotices] = React.useState([]);
    const closeLocalNotice = React.useCallback((key) => {
        setLocalNotices((prev) => {
            const item = prev.find((n) => n.key === key);
            item?.onClose?.();
            return prev.filter((n) => n.key !== key);
        });
    }, []);
    const openLocalNotice = React.useCallback((args, type = 'open') => {
        noticeKeyCounter += 1;
        const key = args.key || `notice_local_${Date.now()}_${noticeKeyCounter}`;
        let safeOnClose = args.onClose;
        if (args.onClose) {
            let closed = false;
            safeOnClose = () => {
                if (!closed) {
                    closed = true;
                    args.onClose?.();
                }
            };
        }
        const noticeItem = {
            ...args,
            key,
            type: args.type || type,
            onClose: safeOnClose,
        };
        setLocalNotices((prev) => {
            const index = prev.findIndex((n) => n.key === key);
            if (index >= 0) {
                const next = [...prev];
                next[index] = {
                    ...prev[index],
                    ...noticeItem,
                    onClose: safeOnClose || prev[index].onClose,
                };
                return next;
            }
            return [...prev, noticeItem];
        });
    }, []);
    const localApi = React.useMemo(() => {
        return {
            open: (args) => openLocalNotice(args, args.type || 'open'),
            info: (args) => openLocalNotice(args, 'info'),
            success: (args) => openLocalNotice(args, 'success'),
            warning: (args) => openLocalNotice(args, 'warning'),
            error: (args) => openLocalNotice(args, 'error'),
            close: (key) => closeLocalNotice(key),
            destroy: () => {
                setLocalNotices((prev) => {
                    prev.forEach((n) => n.onClose?.());
                    return [];
                });
            },
        };
    }, [openLocalNotice, closeLocalNotice]);
    const contextHolder = ((0, jsx_runtime_1.jsx)(NotificationContainer_1.NotificationContainer, { notices: localNotices, onCloseNotice: closeLocalNotice }));
    return [localApi, contextHolder];
}
//# sourceMappingURL=Notification.js.map