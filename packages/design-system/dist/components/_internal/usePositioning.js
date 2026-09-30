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
exports.usePositioning = usePositioning;
const React = __importStar(require("react"));
function usePositioning({ triggerRef, contentRef, side = 'top', align = 'center', offset = 8, viewportPadding = 8, enabled = true, }) {
    const [position, setPosition] = React.useState({
        x: 0,
        y: 0,
        actualSide: side,
        actualAlign: align,
    });
    const updatePosition = React.useCallback(() => {
        if (!enabled || !triggerRef.current || !contentRef.current || typeof window === 'undefined') {
            return;
        }
        const triggerRect = triggerRef.current.getBoundingClientRect();
        const contentRect = contentRef.current.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let computedSide = side;
        let computedAlign = align;
        // Flip side if colliding with viewport edge
        if (side === 'top' && triggerRect.top - offset - contentRect.height < viewportPadding) {
            if (triggerRect.bottom + offset + contentRect.height <= vh - viewportPadding) {
                computedSide = 'bottom';
            }
        }
        else if (side === 'bottom' && triggerRect.bottom + offset + contentRect.height > vh - viewportPadding) {
            if (triggerRect.top - offset - contentRect.height >= viewportPadding) {
                computedSide = 'top';
            }
        }
        else if (side === 'left' && triggerRect.left - offset - contentRect.width < viewportPadding) {
            if (triggerRect.right + offset + contentRect.width <= vw - viewportPadding) {
                computedSide = 'right';
            }
        }
        else if (side === 'right' && triggerRect.right + offset + contentRect.width > vw - viewportPadding) {
            if (triggerRect.left - offset - contentRect.width >= viewportPadding) {
                computedSide = 'left';
            }
        }
        let x = 0;
        let y = 0;
        if (computedSide === 'top' || computedSide === 'bottom') {
            y = computedSide === 'top'
                ? triggerRect.top - contentRect.height - offset
                : triggerRect.bottom + offset;
            if (computedAlign === 'start') {
                x = triggerRect.left;
            }
            else if (computedAlign === 'end') {
                x = triggerRect.right - contentRect.width;
            }
            else {
                x = triggerRect.left + (triggerRect.width - contentRect.width) / 2;
            }
            // Clamp x inside viewport padding
            x = Math.max(viewportPadding, Math.min(x, vw - contentRect.width - viewportPadding));
        }
        else {
            x = computedSide === 'left'
                ? triggerRect.left - contentRect.width - offset
                : triggerRect.right + offset;
            if (computedAlign === 'start') {
                y = triggerRect.top;
            }
            else if (computedAlign === 'end') {
                y = triggerRect.bottom - contentRect.height;
            }
            else {
                y = triggerRect.top + (triggerRect.height - contentRect.height) / 2;
            }
            // Clamp y inside viewport padding
            y = Math.max(viewportPadding, Math.min(y, vh - contentRect.height - viewportPadding));
        }
        setPosition({
            x: Math.round(x),
            y: Math.round(y),
            actualSide: computedSide,
            actualAlign: computedAlign,
        });
    }, [triggerRef, contentRef, side, align, offset, viewportPadding, enabled]);
    const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;
    useIsomorphicLayoutEffect(() => {
        if (!enabled)
            return;
        updatePosition();
        // Secondary frame update to capture exact mounted layout dimensions
        const frame = requestAnimationFrame(updatePosition);
        window.addEventListener('resize', updatePosition, { passive: true });
        window.addEventListener('scroll', updatePosition, { passive: true, capture: true });
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [enabled, updatePosition]);
    return position;
}
//# sourceMappingURL=usePositioning.js.map