"use strict";
'use client';
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DialogTitle = DialogTitle;
const jsx_runtime_1 = require("react/jsx-runtime");
const clsx_1 = __importDefault(require("clsx"));
const DialogContext_1 = require("./DialogContext");
function DialogTitle({ children, className, id, ...restProps }) {
    const { titleId } = (0, DialogContext_1.useDialogContext)();
    return ((0, jsx_runtime_1.jsx)("h2", { id: id || titleId, className: (0, clsx_1.default)('ds-dialog-title', className), ...restProps, children: children }));
}
//# sourceMappingURL=DialogTitle.js.map