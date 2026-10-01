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
exports.useOutsidePointer = useOutsidePointer;
const React = __importStar(require("react"));
function useOutsidePointer({ enabled, refs, onOutsidePointer, }) {
    const savedHandler = React.useRef(onOutsidePointer);
    React.useEffect(() => {
        savedHandler.current = onOutsidePointer;
    }, [onOutsidePointer]);
    React.useEffect(() => {
        if (!enabled || typeof document === 'undefined')
            return;
        function handlePointerDown(event) {
            const target = event.target;
            if (!target)
                return;
            const isInside = refs.some(ref => {
                if (!ref)
                    return false;
                const el = 'current' in ref ? ref.current : ref;
                return el ? el.contains(target) : false;
            });
            if (!isInside) {
                savedHandler.current(event);
            }
        }
        document.addEventListener('mousedown', handlePointerDown, true);
        document.addEventListener('touchstart', handlePointerDown, true);
        return () => {
            document.removeEventListener('mousedown', handlePointerDown, true);
            document.removeEventListener('touchstart', handlePointerDown, true);
        };
    }, [enabled, refs]);
}
//# sourceMappingURL=useOutsidePointer.js.map