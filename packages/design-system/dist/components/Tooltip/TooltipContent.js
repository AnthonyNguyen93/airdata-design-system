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
exports.TooltipContent = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
const TooltipContext_1 = require("./TooltipContext");
const Portal_1 = require("../_internal/Portal");
const usePositioning_1 = require("../_internal/usePositioning");
const useEscapeKey_1 = require("../_internal/useEscapeKey");
const Slot_1 = require("../_internal/Slot");
exports.TooltipContent = React.forwardRef(function TooltipContent({ side = 'top', align = 'center', offset = 6, children, className, style, ...restProps }, forwardedRef) {
    const { isOpen, contentRef, triggerRef, contentId, closeImmediately } = (0, TooltipContext_1.useTooltipContext)();
    (0, useEscapeKey_1.useEscapeKey)(isOpen, () => {
        closeImmediately();
    });
    const position = (0, usePositioning_1.usePositioning)({
        triggerRef,
        contentRef,
        side,
        align,
        offset,
        enabled: isOpen,
    });
    if (!isOpen)
        return null;
    const mergedRef = (0, Slot_1.mergeRefs)(forwardedRef, contentRef);
    return ((0, jsx_runtime_1.jsx)(Portal_1.Portal, { children: (0, jsx_runtime_1.jsx)("div", { ref: mergedRef, id: contentId, role: "tooltip", className: (0, clsx_1.default)('ds-tooltip-content', `ds-tooltip-content--${position.actualSide}`, `ds-tooltip-content--align-${position.actualAlign}`, className), style: {
                position: 'fixed',
                top: `${position.y}px`,
                left: `${position.x}px`,
                ...style,
            }, ...restProps, children: children }) }));
});
//# sourceMappingURL=TooltipContent.js.map