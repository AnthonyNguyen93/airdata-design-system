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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TableContainer = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const clsx_1 = __importDefault(require("clsx"));
exports.TableContainer = React.forwardRef(function TableContainer({ 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, role: roleProp, scrollableRegion = false, className, children, tabIndex: tabIndexProp, ...props }, ref) {
    const hasAccessibleName = Boolean(ariaLabel || ariaLabelledby);
    // role="region" is allowed only when an accessible name is present.
    // If no accessible name is provided, avoid creating an unnamed landmark.
    let computedRole = roleProp;
    if (!computedRole && scrollableRegion && hasAccessibleName) {
        computedRole = 'region';
    }
    else if (computedRole === 'region' && !hasAccessibleName) {
        computedRole = undefined;
    }
    // tabIndex: assign 0 only when scrollableRegion is true (or explicitly specified)
    const computedTabIndex = tabIndexProp !== undefined ? tabIndexProp : scrollableRegion ? 0 : undefined;
    return ((0, jsx_runtime_1.jsx)("div", { ref: ref, role: computedRole, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, tabIndex: computedTabIndex, className: (0, clsx_1.default)('ds-table-container', className), ...props, children: children }));
});
exports.TableContainer.displayName = 'TableContainer';
//# sourceMappingURL=TableContainer.js.map