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
exports.Slider = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
function getPrecision(step) {
    const str = step.toString();
    return str.includes('.') ? str.split('.')[1].length : 0;
}
function roundToStep(val, min, max, step) {
    const p = getPrecision(step);
    const clamped = Math.max(min, Math.min(max, val));
    const steps = Math.round((clamped - min) / step);
    const raw = steps * step + min;
    const fixed = Number(raw.toFixed(p));
    return Math.max(min, Math.min(max, fixed));
}
function valueToPercent(val, min, max) {
    if (max <= min)
        return 0;
    const pct = ((val - min) / (max - min)) * 100;
    return Math.max(0, Math.min(100, pct));
}
exports.Slider = React.forwardRef(({ range = false, min = 0, max = 100, step = 1, value: controlledValue, defaultValue, onChange, onAfterChange, disabled = false, marks, prefixIcon, suffixIcon, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, 'aria-describedby': ariaDescribedby, className, style, id, ...restProps }, ref) => {
    const isControlled = controlledValue !== undefined;
    const initialUncontrolled = React.useMemo(() => {
        if (defaultValue !== undefined) {
            return defaultValue;
        }
        return range ? [min, max] : min;
    }, [defaultValue, range, min, max]);
    const [uncontrolledValue, setUncontrolledValue] = React.useState(initialUncontrolled);
    const resolvedValue = isControlled ? controlledValue : uncontrolledValue;
    const railRef = React.useRef(null);
    const [draggingIndex, setDraggingIndex] = React.useState(null);
    // Normalize value into [v0, v1] for range, or v for single
    const singleVal = typeof resolvedValue === 'number' ? resolvedValue : (resolvedValue?.[0] ?? min);
    const rangeVal = Array.isArray(resolvedValue)
        ? [resolvedValue[0], resolvedValue[1]]
        : [singleVal, max];
    const updateSingleValue = React.useCallback((newVal) => {
        const rounded = roundToStep(newVal, min, max, step);
        if (rounded !== singleVal) {
            if (!isControlled) {
                setUncontrolledValue(rounded);
            }
            onChange?.(rounded);
        }
        return rounded;
    }, [min, max, step, singleVal, isControlled, onChange]);
    const updateRangeValue = React.useCallback((index, candidateVal) => {
        const rounded = roundToStep(candidateVal, min, max, step);
        let [v0, v1] = rangeVal;
        if (index === 0) {
            // Thumb 0 cannot exceed Thumb 1
            v0 = Math.min(v1, rounded);
        }
        else {
            // Thumb 1 cannot be less than Thumb 0
            v1 = Math.max(v0, rounded);
        }
        const next = [v0, v1];
        if (v0 !== rangeVal[0] || v1 !== rangeVal[1]) {
            if (!isControlled) {
                setUncontrolledValue(next);
            }
            onChange?.(next);
        }
        return next;
    }, [min, max, step, rangeVal, isControlled, onChange]);
    // Compute pointer value from mouse/touch clientX
    const getValueFromPointer = React.useCallback((clientX) => {
        if (!railRef.current)
            return min;
        const rect = railRef.current.getBoundingClientRect();
        if (rect.width <= 0)
            return min;
        const ratio = (clientX - rect.left) / rect.width;
        const clampedRatio = Math.max(0, Math.min(1, ratio));
        const raw = min + clampedRatio * (max - min);
        return roundToStep(raw, min, max, step);
    }, [min, max, step]);
    // Rail click handler
    const handleRailClick = React.useCallback((e) => {
        if (disabled)
            return;
        const clickedVal = getValueFromPointer(e.clientX);
        if (!range) {
            const committed = updateSingleValue(clickedVal);
            onAfterChange?.(committed);
        }
        else {
            // Find closer thumb
            const dist0 = Math.abs(clickedVal - rangeVal[0]);
            const dist1 = Math.abs(clickedVal - rangeVal[1]);
            const closerIndex = dist0 <= dist1 ? 0 : 1;
            const committed = updateRangeValue(closerIndex, clickedVal);
            onAfterChange?.(committed);
        }
    }, [disabled, getValueFromPointer, range, updateSingleValue, updateRangeValue, rangeVal, onAfterChange]);
    // Drag handle pointerdown
    const handleThumbPointerDown = React.useCallback((index, e) => {
        if (disabled)
            return;
        e.stopPropagation();
        e.preventDefault();
        setDraggingIndex(index);
        e.target.setPointerCapture(e.pointerId);
    }, [disabled]);
    const handleThumbPointerMove = React.useCallback((index, e) => {
        if (draggingIndex !== index || disabled)
            return;
        const pointerVal = getValueFromPointer(e.clientX);
        if (!range) {
            updateSingleValue(pointerVal);
        }
        else {
            updateRangeValue(index, pointerVal);
        }
    }, [draggingIndex, disabled, getValueFromPointer, range, updateSingleValue, updateRangeValue]);
    const handleThumbPointerUp = React.useCallback((index, e) => {
        if (draggingIndex !== index)
            return;
        setDraggingIndex(null);
        try {
            e.target.releasePointerCapture(e.pointerId);
        }
        catch {
            // ignore
        }
        onAfterChange?.(range ? rangeVal : singleVal);
    }, [draggingIndex, onAfterChange, range, rangeVal, singleVal]);
    // Keyboard navigation
    const handleKeyDown = React.useCallback((index, e) => {
        if (disabled)
            return;
        const currentThumbVal = range ? rangeVal[index] : singleVal;
        let nextVal = currentThumbVal;
        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                e.preventDefault();
                nextVal = currentThumbVal + step;
                break;
            case 'ArrowLeft':
            case 'ArrowDown':
                e.preventDefault();
                nextVal = currentThumbVal - step;
                break;
            case 'PageUp':
                e.preventDefault();
                nextVal = currentThumbVal + step * 10;
                break;
            case 'PageDown':
                e.preventDefault();
                nextVal = currentThumbVal - step * 10;
                break;
            case 'Home':
                e.preventDefault();
                nextVal = range ? (index === 0 ? min : rangeVal[0]) : min;
                break;
            case 'End':
                e.preventDefault();
                nextVal = range ? (index === 0 ? rangeVal[1] : max) : max;
                break;
            default:
                return;
        }
        if (!range) {
            const committed = updateSingleValue(nextVal);
            onAfterChange?.(committed);
        }
        else {
            const committed = updateRangeValue(index, nextVal);
            onAfterChange?.(committed);
        }
    }, [disabled, range, rangeVal, singleVal, step, min, max, updateSingleValue, updateRangeValue, onAfterChange]);
    // Track positioning
    const trackStyle = React.useMemo(() => {
        if (!range) {
            const pct = valueToPercent(singleVal, min, max);
            return { left: '0%', width: `${pct}%` };
        }
        const startPct = valueToPercent(rangeVal[0], min, max);
        const endPct = valueToPercent(rangeVal[1], min, max);
        return {
            left: `${startPct}%`,
            width: `${Math.max(0, endPct - startPct)}%`,
        };
    }, [range, singleVal, rangeVal, min, max]);
    // Handle positions
    const handle0Pct = valueToPercent(range ? rangeVal[0] : singleVal, min, max);
    const handle1Pct = range ? valueToPercent(rangeVal[1], min, max) : 0;
    // Accessible labels
    const label0 = Array.isArray(ariaLabel)
        ? ariaLabel[0]
        : ariaLabel || (range ? 'Giá trị tối thiểu' : 'Giá trị');
    const label1 = Array.isArray(ariaLabel)
        ? ariaLabel[1]
        : ariaLabel || 'Giá trị tối đa';
    const hasMarks = marks && Object.keys(marks).length > 0;
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, id: id, className: [
            'ds-slider',
            range && 'ds-slider--range',
            disabled && 'ds-slider--disabled',
            hasMarks && 'ds-slider--with-marks',
            className,
        ]
            .filter(Boolean)
            .join(' '), style: style, ...restProps, children: [prefixIcon && (0, jsx_runtime_1.jsx)("span", { className: "ds-slider__prefix", children: prefixIcon }), (0, jsx_runtime_1.jsxs)("div", { ref: railRef, className: "ds-slider__rail-container", onClick: handleRailClick, children: [(0, jsx_runtime_1.jsx)("div", { className: "ds-slider__rail" }), (0, jsx_runtime_1.jsx)("div", { className: "ds-slider__track", style: trackStyle }), hasMarks && ((0, jsx_runtime_1.jsx)("div", { className: "ds-slider__marks-container", children: Object.entries(marks).map(([key, mark]) => {
                            const numKey = Number(key);
                            const markPct = valueToPercent(numKey, min, max);
                            const isActive = !range
                                ? numKey <= singleVal
                                : numKey >= rangeVal[0] && numKey <= rangeVal[1];
                            const markLabel = typeof mark === 'object' && mark !== null && 'label' in mark
                                ? mark.label
                                : mark;
                            const markCustomStyle = typeof mark === 'object' && mark !== null && 'style' in mark
                                ? mark.style
                                : undefined;
                            return ((0, jsx_runtime_1.jsxs)(React.Fragment, { children: [(0, jsx_runtime_1.jsx)("div", { className: [
                                            'ds-slider__mark-dot',
                                            isActive && 'ds-slider__mark-dot--active',
                                        ]
                                            .filter(Boolean)
                                            .join(' '), style: { left: `${markPct}%` } }), (0, jsx_runtime_1.jsx)("div", { className: [
                                            'ds-slider__mark-label',
                                            isActive && 'ds-slider__mark-label--active',
                                        ]
                                            .filter(Boolean)
                                            .join(' '), style: { left: `${markPct}%`, ...markCustomStyle }, children: markLabel })] }, key));
                        }) })), (0, jsx_runtime_1.jsx)("div", { role: "slider", tabIndex: disabled ? -1 : 0, "aria-valuemin": min, "aria-valuemax": range ? rangeVal[1] : max, "aria-valuenow": range ? rangeVal[0] : singleVal, "aria-disabled": disabled ? 'true' : undefined, "aria-label": label0, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby, className: [
                            'ds-slider__handle',
                            draggingIndex === 0 && 'ds-slider__handle--active',
                        ]
                            .filter(Boolean)
                            .join(' '), style: { left: `${handle0Pct}%` }, onPointerDown: (e) => handleThumbPointerDown(0, e), onPointerMove: (e) => handleThumbPointerMove(0, e), onPointerUp: (e) => handleThumbPointerUp(0, e), onKeyDown: (e) => handleKeyDown(0, e) }), range && ((0, jsx_runtime_1.jsx)("div", { role: "slider", tabIndex: disabled ? -1 : 0, "aria-valuemin": rangeVal[0], "aria-valuemax": max, "aria-valuenow": rangeVal[1], "aria-disabled": disabled ? 'true' : undefined, "aria-label": label1, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby, className: [
                            'ds-slider__handle',
                            draggingIndex === 1 && 'ds-slider__handle--active',
                        ]
                            .filter(Boolean)
                            .join(' '), style: { left: `${handle1Pct}%` }, onPointerDown: (e) => handleThumbPointerDown(1, e), onPointerMove: (e) => handleThumbPointerMove(1, e), onPointerUp: (e) => handleThumbPointerUp(1, e), onKeyDown: (e) => handleKeyDown(1, e) }))] }), suffixIcon && (0, jsx_runtime_1.jsx)("span", { className: "ds-slider__suffix", children: suffixIcon })] }));
});
exports.Slider.displayName = 'Slider';
//# sourceMappingURL=Slider.js.map