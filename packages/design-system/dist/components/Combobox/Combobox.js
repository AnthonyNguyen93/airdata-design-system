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
exports.Combobox = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = require("clsx");
const FieldShell_1 = require("../_internal/FieldShell");
require("./Combobox.css");
/**
 * Normalizes text for Vietnamese-safe, accent-preserving, case-insensitive comparison.
 * Uses Unicode Normalization Form C (NFC) and Vietnamese locale lowercasing.
 */
function normalizeFilterText(text) {
    return text.normalize('NFC').trim().toLocaleLowerCase('vi-VN');
}
/**
 * Airdata Design System — Combobox Component
 *
 * Production-ready single-selection autocomplete primitive adhering to Phase 02A & Phase 02F specifications.
 * Semantic interaction root is a real editable <input> owning role="combobox".
 * Popup listbox with role="listbox" manages selection state through aria-activedescendant.
 * Reuses locked FieldShell for label/helper/error layout and token-driven visual styling.
 */
exports.Combobox = React.forwardRef(function Combobox(props, forwardedRef) {
    const { options, value: controlledValue, defaultValue, onValueChange, size = 'md', placeholder, name, disabled = false, required = false, requiredMessage, invalid = false, helperText, errorMessage, emptyText, 'aria-describedby': consumerAriaDescribedBy, className, controlClassName, popupClassName, id, } = props;
    // Development-only guard: Warn when a visible-label strategy is supplied but resolves to an empty/non-rendering value
    if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
        const labelVal = props.label;
        if ('label' in props &&
            (labelVal === null ||
                labelVal === undefined ||
                labelVal === false ||
                (typeof labelVal === 'string' && labelVal.trim() === ''))) {
            console.warn('[Airdata Design System] Combobox: Provided `label` is empty or non-rendering. An accessible name must provide meaningful text for assistive technologies.');
        }
    }
    // Stable React 18 ID generation for SSR hydration consistency
    const reactId = React.useId();
    const controlId = id || reactId;
    const listboxId = `${controlId}-listbox`;
    const helperId = `${controlId}-helper`;
    const errorId = `${controlId}-error`;
    // Merge forwarded ref with internal input ref
    const inputRef = React.useRef(null);
    const setInputRefs = React.useCallback((node) => {
        inputRef.current = node;
        if (typeof forwardedRef === 'function') {
            forwardedRef(node);
        }
        else if (forwardedRef && typeof forwardedRef === 'object') {
            forwardedRef.current = node;
        }
    }, [forwardedRef]);
    const rootRef = React.useRef(null);
    const popupRef = React.useRef(null);
    // Instance-local persistent option ID map (collision-free, independent of filtered index or surrogates)
    const optionIdMapRef = React.useRef(new Map());
    const nextOptionIdRef = React.useRef(0);
    const getOptionId = React.useCallback((val) => {
        let token = optionIdMapRef.current.get(val);
        if (!token) {
            token = `o${nextOptionIdRef.current++}`;
            optionIdMapRef.current.set(val, token);
        }
        return `${controlId}-opt-${token}`;
    }, [controlId]);
    // Deterministically de-duplicate options by option.value BEFORE rendering, filtering, or navigation
    const deDuplicatedOptions = React.useMemo(() => {
        const seen = new Set();
        const uniqueList = [];
        const duplicates = [];
        for (const opt of options) {
            if (seen.has(opt.value)) {
                duplicates.push(opt.value);
            }
            else {
                seen.add(opt.value);
                uniqueList.push(opt);
            }
        }
        if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production' && duplicates.length > 0) {
            console.error(`[Airdata Design System] Combobox: Duplicate option value(s) detected: [${duplicates.join(', ')}]. Option values must be unique. Only the first occurrence was retained.`);
        }
        return uniqueList;
    }, [options]);
    // Uncontrolled mode: Resolve initial defaultValue strictly once at mount
    const [initialResolvedDefault] = React.useState(() => {
        if (defaultValue === undefined)
            return undefined;
        const match = deDuplicatedOptions.find((o) => o.value === defaultValue);
        if (!match) {
            if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
                console.warn(`[Airdata Design System] Combobox: Initial defaultValue '${defaultValue}' does not match any available option.`);
            }
            return undefined;
        }
        if (match.disabled) {
            if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
                console.warn(`[Airdata Design System] Combobox: Initial defaultValue '${defaultValue}' points to a disabled option and cannot be committed.`);
            }
            return undefined;
        }
        return match.value;
    });
    const isControlled = 'value' in props;
    const [internalSelectedValue, setInternalSelectedValue] = React.useState(initialResolvedDefault);
    // Authoritative selection source: Controlled props.value strictly takes precedence
    const selectedValue = isControlled ? controlledValue : internalSelectedValue;
    const selectedOption = React.useMemo(() => {
        if (selectedValue === undefined || selectedValue === '')
            return undefined;
        return deDuplicatedOptions.find((opt) => opt.value === selectedValue && !opt.disabled);
    }, [selectedValue, deDuplicatedOptions]);
    // Track warning for unmatched controlled value (warn once per unmatched value)
    const warnedUnmatchedRef = React.useRef(undefined);
    React.useEffect(() => {
        if (isControlled &&
            controlledValue !== undefined &&
            controlledValue !== '' &&
            !selectedOption &&
            warnedUnmatchedRef.current !== controlledValue) {
            warnedUnmatchedRef.current = controlledValue;
            if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
                console.warn(`[Airdata Design System] Combobox: Controlled value '${controlledValue}' does not match any available enabled option.`);
            }
        }
    }, [isControlled, controlledValue, selectedOption]);
    // Component states
    const [isOpen, setIsOpen] = React.useState(false);
    const [editingDirty, setEditingDirty] = React.useState(false);
    const [transientQuery, setTransientQuery] = React.useState('');
    const [displayedText, setDisplayedText] = React.useState(() => selectedOption ? selectedOption.label : '');
    const [activeDescendantId, setActiveDescendantId] = React.useState(undefined);
    const [nativeValidationInvalid, setNativeValidationInvalid] = React.useState(false);
    const [placement, setPlacement] = React.useState('bottom');
    // Synchronize displayedText when authoritative selection changes while NOT actively editing
    React.useEffect(() => {
        if (!editingDirty) {
            setDisplayedText(selectedOption ? selectedOption.label : '');
        }
    }, [selectedOption, editingDirty]);
    // Synchronize controlled props.value changes from parent
    const prevControlledValueRef = React.useRef(controlledValue);
    React.useEffect(() => {
        if (isControlled && controlledValue !== prevControlledValueRef.current) {
            prevControlledValueRef.current = controlledValue;
            setEditingDirty(false);
            setTransientQuery('');
            const newMatch = deDuplicatedOptions.find((o) => o.value === controlledValue && !o.disabled);
            setDisplayedText(newMatch ? newMatch.label : '');
        }
    }, [isControlled, controlledValue, deDuplicatedOptions]);
    // Handle dynamic option disappearance in uncontrolled mode
    const prevInternalValueRef = React.useRef(internalSelectedValue);
    React.useEffect(() => {
        if (!isControlled && internalSelectedValue !== undefined) {
            const match = deDuplicatedOptions.find((o) => o.value === internalSelectedValue && !o.disabled);
            if (!match) {
                setInternalSelectedValue(undefined);
                setDisplayedText('');
                if (prevInternalValueRef.current === internalSelectedValue) {
                    prevInternalValueRef.current = undefined;
                    onValueChange?.(undefined);
                }
            }
            else {
                prevInternalValueRef.current = internalSelectedValue;
            }
        }
    }, [isControlled, internalSelectedValue, deDuplicatedOptions, onValueChange]);
    // Filter options: Substring includes matching using Unicode NFC & Vietnamese locale
    const filteredOptions = React.useMemo(() => {
        const normalizedQuery = normalizeFilterText(transientQuery);
        if (!normalizedQuery) {
            return deDuplicatedOptions;
        }
        return deDuplicatedOptions.filter((option) => normalizeFilterText(option.label).includes(normalizedQuery));
    }, [deDuplicatedOptions, transientQuery]);
    // Constraint Validation API: Required validation owned by visible editable input
    React.useEffect(() => {
        const input = inputRef.current;
        if (!input)
            return;
        const defaultMsg = 'Please select an option.';
        const effectiveMsg = requiredMessage ?? defaultMsg;
        if (required && (!selectedOption || editingDirty)) {
            input.setCustomValidity(effectiveMsg);
        }
        else {
            input.setCustomValidity('');
        }
    }, [required, requiredMessage, selectedOption, editingDirty]);
    // Clear native validation error when valid option committed, form reset, or required becomes false
    React.useEffect(() => {
        if (!required) {
            setNativeValidationInvalid(false);
        }
    }, [required]);
    // Effective invalid logic: explicit invalid prop OR meaningful errorMessage OR nativeValidationInvalid
    const isMeaningfulError = typeof errorMessage === 'string' ? errorMessage.trim().length > 0 : Boolean(errorMessage);
    const effectiveInvalid = Boolean(invalid || isMeaningfulError || nativeValidationInvalid);
    // Native invalid event handler
    const handleInvalid = React.useCallback(() => {
        setNativeValidationInvalid(true);
    }, []);
    // Form reset discovery & handling
    React.useEffect(() => {
        const form = inputRef.current?.form;
        if (!form)
            return;
        const handleFormReset = () => {
            setNativeValidationInvalid(false);
            setEditingDirty(false);
            setTransientQuery('');
            setIsOpen(false);
            setActiveDescendantId(undefined);
            if (!isControlled) {
                // UNCONTROLLED: Restore initial valid default selection
                setInternalSelectedValue(initialResolvedDefault);
                const defaultOpt = deDuplicatedOptions.find((o) => o.value === initialResolvedDefault);
                setDisplayedText(defaultOpt ? defaultOpt.label : '');
            }
            else {
                // CONTROLLED: React owner remains source of truth; resync display to current props.value
                const currentOpt = deDuplicatedOptions.find((o) => o.value === controlledValue && !o.disabled);
                setDisplayedText(currentOpt ? currentOpt.label : '');
            }
        };
        form.addEventListener('reset', handleFormReset);
        return () => form.removeEventListener('reset', handleFormReset);
    }, [isControlled, initialResolvedDefault, controlledValue, deDuplicatedOptions]);
    // Outside pointerdown detection: closes popup and abandons transient query
    React.useEffect(() => {
        if (!isOpen)
            return;
        const handleDocumentPointerDown = (e) => {
            const root = rootRef.current;
            if (!root)
                return;
            if (root.contains(e.target)) {
                return; // Click occurred inside Combobox root: do not treat as outside
            }
            // Outside click: close popup and abandon transient query
            setIsOpen(false);
            setEditingDirty(false);
            setTransientQuery('');
            setDisplayedText(selectedOption ? selectedOption.label : '');
            setActiveDescendantId(undefined);
        };
        document.addEventListener('pointerdown', handleDocumentPointerDown);
        return () => document.removeEventListener('pointerdown', handleDocumentPointerDown);
    }, [isOpen, selectedOption]);
    // Viewport-aware popup placement algorithm reading token-backed design constants
    const updatePlacement = React.useCallback(() => {
        if (!isOpen || !rootRef.current || !popupRef.current)
            return;
        const controlEl = rootRef.current;
        const popupEl = popupRef.current;
        // Retrieve token-backed design constants from computed style
        const computed = window.getComputedStyle(popupEl);
        const rawOffset = computed.getPropertyValue('--ds-component-combobox-popup-offset').trim();
        const rawPadding = computed.getPropertyValue('--ds-component-combobox-popup-viewport-padding').trim();
        if (process.env.NODE_ENV !== 'production') {
            if (!rawOffset) {
                console.error('[Airdata DS Combobox] Unresolved required token: --ds-component-combobox-popup-offset is missing or empty.');
            }
            if (!rawPadding) {
                console.error('[Airdata DS Combobox] Unresolved required token: --ds-component-combobox-popup-viewport-padding is missing or empty.');
            }
        }
        const parsedOffset = parseFloat(rawOffset);
        const parsedPadding = parseFloat(rawPadding);
        const offsetPx = Number.isFinite(parsedOffset) ? parsedOffset : 0;
        const paddingPx = Number.isFinite(parsedPadding) ? parsedPadding : 0;
        const controlRect = controlEl.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const availableBelow = Math.max(0, viewportHeight - controlRect.bottom - offsetPx - paddingPx);
        const availableAbove = Math.max(0, controlRect.top - offsetPx - paddingPx);
        const popupScrollHeight = popupEl.scrollHeight;
        const shouldFlipAbove = availableBelow < popupScrollHeight && availableAbove > availableBelow;
        const availableHeight = shouldFlipAbove ? availableAbove : availableBelow;
        setPlacement(shouldFlipAbove ? 'top' : 'bottom');
        popupEl.style.setProperty('--ds-combobox-available-height', `${Math.floor(availableHeight)}px`);
    }, [isOpen]);
    React.useEffect(() => {
        if (isOpen) {
            updatePlacement();
            window.addEventListener('resize', updatePlacement);
            window.addEventListener('scroll', updatePlacement, true);
            return () => {
                window.removeEventListener('resize', updatePlacement);
                window.removeEventListener('scroll', updatePlacement, true);
            };
        }
    }, [isOpen, updatePlacement]);
    // Auto-scroll active option into view when activeDescendantId changes
    React.useEffect(() => {
        if (isOpen && activeDescendantId) {
            const activeEl = document.getElementById(activeDescendantId);
            if (activeEl) {
                activeEl.scrollIntoView({ block: 'nearest' });
            }
        }
    }, [isOpen, activeDescendantId]);
    // Commit selection handler
    const commitOption = React.useCallback((opt) => {
        if (opt.disabled)
            return;
        if (isControlled) {
            // CONTROLLED: Notify parent of requested change. Do not optimistically display or mutate.
            onValueChange?.(opt.value);
            setIsOpen(false);
            setEditingDirty(false);
            setTransientQuery('');
            setActiveDescendantId(undefined);
            setDisplayedText(selectedOption ? selectedOption.label : '');
            setNativeValidationInvalid(false);
        }
        else {
            // UNCONTROLLED: Component owns state; immediately update internal selection and display
            setInternalSelectedValue(opt.value);
            setDisplayedText(opt.label);
            setIsOpen(false);
            setEditingDirty(false);
            setTransientQuery('');
            setActiveDescendantId(undefined);
            setNativeValidationInvalid(false);
            onValueChange?.(opt.value);
        }
    }, [isControlled, selectedOption, onValueChange]);
    // Editable input text change handler
    const handleInputChange = (e) => {
        const newText = e.target.value;
        if (newText === '') {
            // User explicitly cleared input
            setDisplayedText('');
            setTransientQuery('');
            setIsOpen(true);
            if (isControlled) {
                // Controlled pending-clear state: editingDirty = true suppresses stale serialization
                setEditingDirty(true);
                onValueChange?.(undefined);
            }
            else {
                setInternalSelectedValue(undefined);
                setEditingDirty(false);
                onValueChange?.(undefined);
            }
            // Highlight first enabled option in unfiltered list if present
            const firstEnabled = deDuplicatedOptions.find((o) => !o.disabled);
            setActiveDescendantId(firstEnabled ? getOptionId(firstEnabled.value) : undefined);
        }
        else {
            // User is actively typing
            setDisplayedText(newText);
            setTransientQuery(newText);
            setEditingDirty(true);
            setIsOpen(true);
            const normalized = normalizeFilterText(newText);
            const firstMatch = deDuplicatedOptions.find((o) => !o.disabled && normalizeFilterText(o.label).includes(normalized));
            setActiveDescendantId(firstMatch ? getOptionId(firstMatch.value) : undefined);
        }
    };
    // Keyboard navigation handler
    const handleKeyDown = (e) => {
        if (disabled)
            return;
        const enabledOptions = filteredOptions.filter((o) => !o.disabled);
        switch (e.key) {
            case 'ArrowDown': {
                e.preventDefault();
                if (!isOpen) {
                    setIsOpen(true);
                    setTransientQuery('');
                    // If selected option is enabled, start from it; otherwise start from first enabled
                    if (selectedOption && !selectedOption.disabled) {
                        setActiveDescendantId(getOptionId(selectedOption.value));
                    }
                    else {
                        setActiveDescendantId(enabledOptions[0] ? getOptionId(enabledOptions[0].value) : undefined);
                    }
                }
                else if (enabledOptions.length > 0) {
                    const currentIndex = enabledOptions.findIndex((o) => getOptionId(o.value) === activeDescendantId);
                    const nextIndex = currentIndex < 0 || currentIndex >= enabledOptions.length - 1 ? 0 : currentIndex + 1;
                    setActiveDescendantId(getOptionId(enabledOptions[nextIndex].value));
                }
                break;
            }
            case 'ArrowUp': {
                e.preventDefault();
                if (!isOpen) {
                    setIsOpen(true);
                    setTransientQuery('');
                    if (selectedOption && !selectedOption.disabled) {
                        setActiveDescendantId(getOptionId(selectedOption.value));
                    }
                    else {
                        const last = enabledOptions[enabledOptions.length - 1];
                        setActiveDescendantId(last ? getOptionId(last.value) : undefined);
                    }
                }
                else if (enabledOptions.length > 0) {
                    const currentIndex = enabledOptions.findIndex((o) => getOptionId(o.value) === activeDescendantId);
                    const prevIndex = currentIndex <= 0 ? enabledOptions.length - 1 : currentIndex - 1;
                    setActiveDescendantId(getOptionId(enabledOptions[prevIndex].value));
                }
                break;
            }
            case 'Enter': {
                if (isOpen && activeDescendantId) {
                    const activeOpt = enabledOptions.find((o) => getOptionId(o.value) === activeDescendantId);
                    if (activeOpt) {
                        e.preventDefault();
                        commitOption(activeOpt);
                    }
                }
                // If popup is closed or no active option, allow normal form submission
                break;
            }
            case 'Escape': {
                if (isOpen) {
                    e.preventDefault();
                    setIsOpen(false);
                    setEditingDirty(false);
                    setTransientQuery('');
                    setDisplayedText(selectedOption ? selectedOption.label : '');
                    setActiveDescendantId(undefined);
                }
                break;
            }
            case 'Tab': {
                // Natural focus exit: close popup, abandon transient query, restore committed label
                if (isOpen) {
                    setIsOpen(false);
                    setEditingDirty(false);
                    setTransientQuery('');
                    setDisplayedText(selectedOption ? selectedOption.label : '');
                    setActiveDescendantId(undefined);
                }
                break;
            }
            default:
                // Do NOT intercept Home, End, Left, Right, Backspace, Delete: preserve native text editing
                break;
        }
    };
    // Merge consumer-provided aria-describedby with helper and error IDs without overriding
    const effectiveErrorMessage = isMeaningfulError ? errorMessage : undefined;
    const describedByParts = [
        consumerAriaDescribedBy,
        helperText ? helperId : undefined,
        effectiveInvalid && isMeaningfulError ? errorId : undefined,
    ]
        .filter(Boolean)
        .join(' ');
    const ariaDescribedBy = describedByParts
        ? Array.from(new Set(describedByParts.split(/\s+/))).join(' ')
        : undefined;
    // Exact serialized-value derivation: Stale committed value is NEVER serialized when editingDirty
    const serializableValue = React.useMemo(() => {
        if (disabled)
            return '';
        if (editingDirty)
            return '';
        if (!selectedOption)
            return '';
        return selectedOption.value;
    }, [disabled, editingDirty, selectedOption]);
    const comboboxWrapperClasses = (0, clsx_1.clsx)('ds-combobox', `ds-combobox--${size}`, {
        'ds-combobox--open': isOpen,
        'ds-combobox--invalid': effectiveInvalid,
        'ds-combobox--disabled': disabled,
    }, className);
    const controlClasses = (0, clsx_1.clsx)('ds-combobox__control', `ds-combobox__control--${size}`, {
        'ds-combobox__control--invalid': effectiveInvalid,
        'ds-combobox__control--disabled': disabled,
    }, controlClassName);
    const popupClasses = (0, clsx_1.clsx)('ds-combobox__popup', {
        'ds-combobox__popup--bottom': placement === 'bottom',
        'ds-combobox__popup--top': placement === 'top',
    }, popupClassName);
    const labelProp = props.label;
    return ((0, jsx_runtime_1.jsx)(FieldShell_1.FieldShell, { size: size, label: labelProp, controlId: controlId, helperText: helperText, errorMessage: effectiveErrorMessage, isInvalid: effectiveInvalid, required: required, disabled: disabled, className: className, children: (0, jsx_runtime_1.jsxs)("div", { ref: rootRef, className: comboboxWrapperClasses, children: [(0, jsx_runtime_1.jsx)("input", { ref: setInputRefs, id: controlId, type: "text", role: "combobox", autoComplete: "off", autoCorrect: "off", spellCheck: false, disabled: disabled, required: required, value: displayedText, placeholder: placeholder, "aria-expanded": isOpen, "aria-autocomplete": "list", "aria-haspopup": "listbox", "aria-controls": isOpen ? listboxId : undefined, "aria-activedescendant": isOpen ? activeDescendantId : undefined, "aria-invalid": effectiveInvalid ? 'true' : undefined, "aria-describedby": ariaDescribedBy, "aria-label": 'aria-label' in props ? props['aria-label'] : undefined, "aria-labelledby": 'aria-labelledby' in props ? props['aria-labelledby'] : undefined, className: controlClasses, onChange: handleInputChange, onKeyDown: handleKeyDown, onInvalid: handleInvalid, onClick: () => {
                        if (!disabled && !isOpen) {
                            setIsOpen(true);
                            setTransientQuery('');
                        }
                    } }), (0, jsx_runtime_1.jsx)("span", { className: "ds-combobox__chevron-wrapper", "aria-hidden": "true", onPointerDown: (e) => {
                        if (e.pointerType === 'mouse') {
                            e.preventDefault(); // Prevent stealing focus from input
                        }
                    }, onClick: () => {
                        if (disabled)
                            return;
                        inputRef.current?.focus();
                        setIsOpen((prev) => !prev);
                        setTransientQuery('');
                    }, children: (0, jsx_runtime_1.jsx)("svg", { className: "ds-combobox__chevron", focusable: "false", viewBox: "0 0 16 16", fill: "none", xmlns: "http://www.w3.org/2000/svg", children: (0, jsx_runtime_1.jsx)("path", { d: "M3.5 6L8 10.5L12.5 6", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }) }) }), name && ((0, jsx_runtime_1.jsx)("input", { type: "hidden", name: name, value: serializableValue, disabled: disabled, tabIndex: -1, "aria-hidden": "true" })), isOpen && ((0, jsx_runtime_1.jsxs)("div", { ref: popupRef, className: popupClasses, children: [(0, jsx_runtime_1.jsx)("div", { id: listboxId, role: "listbox", tabIndex: -1, className: "ds-combobox__listbox", "aria-label": labelProp
                                ? undefined
                                : 'aria-label' in props
                                    ? props['aria-label']
                                    : 'Options', "aria-labelledby": labelProp
                                ? undefined
                                : 'aria-labelledby' in props
                                    ? props['aria-labelledby']
                                    : undefined, children: filteredOptions.map((opt) => {
                                const optId = getOptionId(opt.value);
                                const isSelected = opt.value === selectedValue;
                                const isActive = activeDescendantId === optId;
                                const optionClasses = (0, clsx_1.clsx)('ds-combobox__option', {
                                    'ds-combobox__option--active': isActive,
                                    'ds-combobox__option--selected': isSelected,
                                    'ds-combobox__option--disabled': opt.disabled,
                                });
                                return ((0, jsx_runtime_1.jsxs)("div", { id: optId, role: "option", "aria-selected": isSelected, "aria-disabled": opt.disabled ? 'true' : undefined, className: optionClasses, onPointerDown: (e) => {
                                        if (e.pointerType === 'mouse') {
                                            // Mouse: prevent input blur before option click completes
                                            e.preventDefault();
                                        }
                                        // Touch/Pen: do NOT preventDefault to allow natural scrolling
                                    }, onClick: () => {
                                        if (opt.disabled)
                                            return;
                                        commitOption(opt);
                                    }, children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-combobox__option-text", children: opt.label }), isSelected && ((0, jsx_runtime_1.jsx)("svg", { className: "ds-combobox__option-check", "aria-hidden": "true", focusable: "false", viewBox: "0 0 16 16", fill: "none", xmlns: "http://www.w3.org/2000/svg", children: (0, jsx_runtime_1.jsx)("path", { d: "M3.5 8.5L6.5 11.5L12.5 4.5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }) }))] }, opt.value));
                            }) }), filteredOptions.length === 0 && ((0, jsx_runtime_1.jsx)("div", { className: "ds-combobox__empty", role: "status", "aria-live": "polite", children: emptyText ?? 'Không tìm thấy kết quả' }))] }))] }) }));
});
exports.Combobox.displayName = 'Combobox';
//# sourceMappingURL=Combobox.js.map