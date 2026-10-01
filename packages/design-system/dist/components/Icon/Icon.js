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
exports.Icon = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
require("./Icon.css");
/**
 * Airdata Design System — Generic Icon Component
 *
 * Renders an Airdata icon component with centralized size, tone, accent,
 * and accessibility attribute propagation.
 *
 * @example
 * ```tsx
 * <Icon icon={AircraftIcon} size="md" tone="brand" accent />
 * <Icon icon={SearchIcon} size="sm" decorative={false} title="Search flights" />
 * ```
 */
exports.Icon = React.forwardRef(function Icon(props, ref) {
    const { icon: IconComponent, ...rest } = props;
    return (0, jsx_runtime_1.jsx)(IconComponent, { ref: ref, ...rest });
});
exports.Icon.displayName = 'Icon';
//# sourceMappingURL=Icon.js.map