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
exports.Rate = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const DefaultStarIcon = ({ filled }) => ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 20 20", width: "20", height: "20", fill: filled ? '#FADB14' : '#E2E8F0', "aria-hidden": "true", className: "ds-rate__star-svg", children: (0, jsx_runtime_1.jsx)("path", { d: "M10 1.5l2.6 5.27 5.82.85-4.21 4.1 1 5.79L10 14.77l-5.21 2.74 1-5.79-4.21-4.1 5.82-.85L10 1.5z" }) }));
exports.Rate = React.forwardRef(({ count = 5, value: controlledValue, defaultValue = 0, onChange, onHoverChange, allowHalf = false, allowClear = true, disabled = false, readOnly = false, character, tooltips, className, style, id, name, 'aria-label': ariaLabel = 'Đánh giá', 'aria-labelledby': ariaLabelledby, 'aria-describedby': ariaDescribedby, ...restProps }, ref) => {
    const isControlled = controlledValue !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const resolvedValue = isControlled ? controlledValue : uncontrolledValue;
    const [hoverValue, setHoverValue] = React.useState(null);
    const displayValue = hoverValue !== null ? hoverValue : resolvedValue;
    const isInteractive = !disabled && !readOnly;
    const getItemValue = React.useCallback((index, e) => {
        if (!allowHalf) {
            return index + 1;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const isLeftHalf = e.clientX - rect.left < rect.width / 2;
        return isLeftHalf ? index + 0.5 : index + 1;
    }, [allowHalf]);
    const handleMouseMove = React.useCallback((index, e) => {
        if (!isInteractive)
            return;
        const newHover = getItemValue(index, e);
        if (newHover !== hoverValue) {
            setHoverValue(newHover);
            onHoverChange?.(newHover);
        }
    }, [isInteractive, getItemValue, hoverValue, onHoverChange]);
    const handleMouseLeave = React.useCallback(() => {
        if (!isInteractive)
            return;
        if (hoverValue !== null) {
            setHoverValue(null);
            onHoverChange?.(0);
        }
    }, [isInteractive, hoverValue, onHoverChange]);
    const handleClick = React.useCallback((index, e) => {
        if (!isInteractive)
            return;
        const targetValue = getItemValue(index, e);
        let commitValue = targetValue;
        if (allowClear && resolvedValue === targetValue) {
            commitValue = 0;
        }
        if (!isControlled) {
            setUncontrolledValue(commitValue);
        }
        setHoverValue(null);
        onChange?.(commitValue);
    }, [isInteractive, getItemValue, allowClear, resolvedValue, isControlled, onChange]);
    const handleKeyDown = React.useCallback((e) => {
        if (!isInteractive)
            return;
        const step = allowHalf ? 0.5 : 1;
        let nextValue = resolvedValue;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                e.preventDefault();
                nextValue = Math.min(count, Number((resolvedValue + step).toFixed(1)));
                break;
            case 'ArrowLeft':
            case 'ArrowDown':
                e.preventDefault();
                nextValue = Math.max(0, Number((resolvedValue - step).toFixed(1)));
                break;
            case 'Home':
                e.preventDefault();
                nextValue = 0;
                break;
            case 'End':
                e.preventDefault();
                nextValue = count;
                break;
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (allowClear && resolvedValue > 0) {
                    nextValue = 0;
                }
                break;
            default:
                return;
        }
        if (nextValue !== resolvedValue) {
            if (!isControlled) {
                setUncontrolledValue(nextValue);
            }
            onChange?.(nextValue);
        }
    }, [isInteractive, allowHalf, resolvedValue, count, allowClear, isControlled, onChange]);
    const renderCharacter = (index, filled) => {
        if (typeof character === 'function') {
            return character({ index, value: displayValue });
        }
        if (character) {
            return character;
        }
        return (0, jsx_runtime_1.jsx)(DefaultStarIcon, { filled: filled });
    };
    const items = Array.from({ length: count }, (_, i) => {
        const isFull = displayValue >= i + 1;
        const isHalf = allowHalf && displayValue >= i + 0.5 && displayValue < i + 1;
        const tooltip = tooltips?.[i];
        return ((0, jsx_runtime_1.jsxs)("div", { className: [
                'ds-rate__item',
                isFull && 'ds-rate__item--full',
                isHalf && 'ds-rate__item--half',
            ]
                .filter(Boolean)
                .join(' '), title: tooltip, onMouseMove: (e) => handleMouseMove(i, e), onClick: (e) => handleClick(i, e), "data-rate-index": i, children: [allowHalf && ((0, jsx_runtime_1.jsx)("div", { className: "ds-rate__star-half", style: { display: isHalf ? 'block' : 'none' }, "aria-hidden": "true", children: renderCharacter(i, true) })), (0, jsx_runtime_1.jsx)("div", { className: [
                        'ds-rate__star',
                        isFull && 'ds-rate__star--full',
                    ]
                        .filter(Boolean)
                        .join(' '), children: renderCharacter(i, isFull) })] }, i));
    });
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, id: id, role: "slider", tabIndex: disabled ? -1 : 0, "aria-valuemin": 0, "aria-valuemax": count, "aria-valuenow": resolvedValue, "aria-valuetext": `${resolvedValue} / ${count} sao`, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby, "aria-disabled": disabled ? 'true' : undefined, "aria-readonly": readOnly ? 'true' : undefined, className: [
            'ds-rate',
            disabled && 'ds-rate--disabled',
            readOnly && 'ds-rate--readonly',
            className,
        ]
            .filter(Boolean)
            .join(' '), style: style, onMouseLeave: handleMouseLeave, onKeyDown: handleKeyDown, ...restProps, children: [items, tooltips && tooltips[Math.ceil(displayValue) - 1] && ((0, jsx_runtime_1.jsx)("span", { className: "ds-rate__text", children: tooltips[Math.ceil(displayValue) - 1] }))] }));
});
exports.Rate.displayName = 'Rate';
//# sourceMappingURL=Rate.js.map