"use strict";
'use client';
Object.defineProperty(exports, "__esModule", { value: true });
exports.mergeRefs = mergeRefs;
exports.composeEventHandlers = composeEventHandlers;
function mergeRefs(...refs) {
    return (value) => {
        refs.forEach(ref => {
            if (!ref)
                return;
            if (typeof ref === 'function') {
                ref(value);
            }
            else if (typeof ref === 'object' && 'current' in ref) {
                ref.current = value;
            }
        });
    };
}
function composeEventHandlers(originalHandler, ourHandler, { checkForDefaultPrevented = true } = {}) {
    return function handleEvent(event) {
        originalHandler?.(event);
        if (!checkForDefaultPrevented || !event.defaultPrevented) {
            ourHandler?.(event);
        }
    };
}
//# sourceMappingURL=Slot.js.map