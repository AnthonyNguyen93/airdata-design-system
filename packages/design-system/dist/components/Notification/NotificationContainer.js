"use strict";
'use client';
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationContainer = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const NotificationNotice_1 = require("./NotificationNotice");
const Portal_1 = require("../_internal/Portal");
const NotificationContainer = ({ notices, onCloseNotice, }) => {
    if (notices.length === 0) {
        return null;
    }
    // Group by placement
    const grouped = notices.reduce((acc, notice) => {
        const placement = notice.placement || 'topRight';
        if (!acc[placement]) {
            acc[placement] = [];
        }
        acc[placement].push(notice);
        return acc;
    }, {});
    return ((0, jsx_runtime_1.jsx)(Portal_1.Portal, { children: Object.entries(grouped).map(([placement, items]) => ((0, jsx_runtime_1.jsx)("div", { role: "region", "aria-label": "Th\u00F4ng b\u00E1o", className: [
                'ds-notification-container',
                `ds-notification-container--${placement}`,
            ].join(' '), children: items.map(({ key, ...restItem }) => ((0, jsx_runtime_1.jsx)(NotificationNotice_1.NotificationNotice, { noticeKey: key, ...restItem, onInternalClose: onCloseNotice }, key))) }, placement))) }));
};
exports.NotificationContainer = NotificationContainer;
//# sourceMappingURL=NotificationContainer.js.map