"use strict";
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
exports.Segmented = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
exports.Segmented = React.forwardRef(({ options, value, defaultValue, size = 'medium', disabled = false, block = false, onChange, 'aria-label': ariaLabel = 'Nhóm lựa chọn phân đoạn', className, style, ...restProps }, ref) => {
    // Chuẩn hóa danh sách options thành mảng SegmentedOptionObject
    const normalizedOptions = React.useMemo(() => {
        return (options || []).map((opt) => {
            if (typeof opt === 'string' || typeof opt === 'number') {
                return {
                    value: opt,
                    label: String(opt),
                    disabled: false,
                };
            }
            return opt;
        });
    }, [options]);
    // Trạng thái controlled / uncontrolled
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState(() => {
        if (defaultValue !== undefined)
            return defaultValue;
        return normalizedOptions[0]?.value;
    });
    const currentValue = isControlled ? value : internalValue;
    // Ref array phục vụ chuyển focus phím
    const itemRefs = React.useRef([]);
    const handleSelect = (optValue, optDisabled) => {
        if (disabled || optDisabled)
            return;
        // Quy tắc cốt lõi: CHỈ phát callback khi giá trị thực sự đổi
        if (optValue === currentValue)
            return;
        if (!isControlled) {
            setInternalValue(optValue);
        }
        onChange?.(optValue);
    };
    // Điều hướng phím: ArrowRight/Left/Up/Down, Home, End
    const handleKeyDown = (e) => {
        if (disabled)
            return;
        const enabledIndices = normalizedOptions
            .map((opt, idx) => ({ opt, idx }))
            .filter(({ opt }) => !opt.disabled);
        if (enabledIndices.length === 0)
            return;
        const currentEnabledPos = enabledIndices.findIndex(({ opt }) => opt.value === currentValue);
        let targetOptionIdx = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const nextPos = currentEnabledPos >= 0 && currentEnabledPos < enabledIndices.length - 1
                ? currentEnabledPos + 1
                : 0;
            targetOptionIdx = enabledIndices[nextPos].idx;
        }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prevPos = currentEnabledPos > 0
                ? currentEnabledPos - 1
                : enabledIndices.length - 1;
            targetOptionIdx = enabledIndices[prevPos].idx;
        }
        else if (e.key === 'Home') {
            e.preventDefault();
            targetOptionIdx = enabledIndices[0].idx;
        }
        else if (e.key === 'End') {
            e.preventDefault();
            targetOptionIdx = enabledIndices[enabledIndices.length - 1].idx;
        }
        if (targetOptionIdx !== null) {
            const targetOpt = normalizedOptions[targetOptionIdx];
            handleSelect(targetOpt.value, targetOpt.disabled);
            itemRefs.current[targetOptionIdx]?.focus();
        }
        restProps.onKeyDown?.(e);
    };
    const firstEnabledIdx = normalizedOptions.findIndex((opt) => !disabled && !opt.disabled);
    const hasSelectedEnabled = normalizedOptions.some((opt) => opt.value === currentValue && !disabled && !opt.disabled);
    const sizeClass = `ds-segmented--${size}`;
    const blockClass = block ? 'ds-segmented--block' : undefined;
    const disabledClass = disabled ? 'ds-segmented--disabled' : undefined;
    return ((0, jsx_runtime_1.jsx)("div", { ref: ref, role: "radiogroup", "aria-label": ariaLabel, "aria-disabled": disabled ? 'true' : undefined, tabIndex: disabled ? -1 : 0, onKeyDown: handleKeyDown, className: [
            'ds-segmented',
            sizeClass,
            blockClass,
            disabledClass,
            className,
        ]
            .filter(Boolean)
            .join(' '), style: style, ...restProps, children: normalizedOptions.map((opt, idx) => {
            const isSelected = opt.value === currentValue;
            const isItemDisabled = disabled || Boolean(opt.disabled);
            const isTabCandidate = isSelected || (!hasSelectedEnabled && idx === firstEnabledIdx);
            return ((0, jsx_runtime_1.jsxs)("button", { ref: (el) => {
                    itemRefs.current[idx] = el;
                }, type: "button", role: "radio", "aria-checked": isSelected, "aria-disabled": isItemDisabled ? 'true' : undefined, disabled: isItemDisabled, tabIndex: isTabCandidate && !isItemDisabled ? 0 : -1, title: opt.title, onClick: () => handleSelect(opt.value, opt.disabled), className: [
                    'ds-segmented__item',
                    isSelected ? 'ds-segmented__item--selected' : undefined,
                    isItemDisabled ? 'ds-segmented__item--disabled' : undefined,
                    opt.className,
                ]
                    .filter(Boolean)
                    .join(' '), children: [opt.icon && (0, jsx_runtime_1.jsx)("span", { className: "ds-segmented__item-icon", children: opt.icon }), (0, jsx_runtime_1.jsx)("span", { className: "ds-segmented__item-label", children: opt.label })] }, String(opt.value)));
        }) }));
});
exports.Segmented.displayName = 'Segmented';
//# sourceMappingURL=Segmented.js.map