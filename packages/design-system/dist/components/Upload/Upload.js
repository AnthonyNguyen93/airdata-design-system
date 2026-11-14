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
exports.Upload = void 0;
const jsx_runtime_1 = require("react/jsx-runtime");
const React = __importStar(require("react"));
const Button_1 = require("../Button");
// Internal Attachment SVG icon matching Figma 14x14
const AttachmentIcon = () => ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 14 14", width: "14", height: "14", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M11.5 6.5l-5.65 5.65a3.18 3.18 0 01-4.5-4.5l6.36-6.36a2.12 2.12 0 013 3L4.35 10.65a1.06 1.06 0 01-1.5-1.5L8.5 3.5l.71.71-5.65 5.65a.06.06 0 000 .09.06.06 0 00.09 0l6.36-6.36a1.12 1.12 0 00-1.59-1.59L2.06 8.35a2.18 2.18 0 003.09 3.09L10.79 5.8l.71.7z" }) }));
// Internal Delete/Close SVG icon matching Figma 14x14
const DeleteIcon = () => ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 14 14", width: "14", height: "14", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M2.5 3.5h9v1h-9v-1zm1 2h7v7a1 1 0 01-1 1h-5a1 1 0 01-1-1v-7zm2 1.5v4.5h1V7h-1zm2 0v4.5h1V7h-1zm-2.5-5h4l-.5-1h-3l-.5 1z" }) }));
// Internal Upload Arrow SVG icon matching Figma 14x14
const UploadIcon = () => ((0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 14 14", width: "14", height: "14", fill: "currentColor", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("path", { d: "M7 1.5l3.5 3.5h-2.5v5h-2v-5H3.5L7 1.5zm-5 9.5h10v1.5H2V11z" }) }));
// File validation helper
function isAcceptedFile(file, accept) {
    if (!accept)
        return true;
    const acceptedTypes = accept.split(',').map((s) => s.trim().toLowerCase());
    const fileName = file.name.toLowerCase();
    const mimeType = (file.type || '').toLowerCase();
    return acceptedTypes.some((rule) => {
        if (rule.startsWith('.')) {
            return fileName.endsWith(rule);
        }
        if (rule.endsWith('/*')) {
            const prefix = rule.slice(0, -2);
            return mimeType.startsWith(prefix);
        }
        return mimeType === rule;
    });
}
function formatFileSize(bytes) {
    if (bytes === undefined || bytes === null || isNaN(bytes))
        return '';
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
let fileUidCounter = 0;
exports.Upload = React.forwardRef(({ accept, maxSize, maxCount, multiple = false, disabled = false, listType = 'file', fileList: controlledFileList, defaultFileList = [], onChange, onRemove, beforeUpload, showUploadList = true, children, 'aria-label': ariaLabel = 'Tải lên tập tin', 'aria-labelledby': ariaLabelledby, 'aria-describedby': ariaDescribedby, className, style, id, name = 'file', ...restProps }, ref) => {
    const isControlled = controlledFileList !== undefined;
    const [uncontrolledFileList, setUncontrolledFileList] = React.useState(defaultFileList);
    const resolvedFileList = isControlled ? controlledFileList : uncontrolledFileList;
    const inputRef = React.useRef(null);
    const createdUrlsRef = React.useRef(new Set());
    // Clean up created object URLs on unmount
    React.useEffect(() => {
        const urls = createdUrlsRef.current;
        return () => {
            urls.forEach((u) => {
                try {
                    URL.revokeObjectURL(u);
                }
                catch {
                    // ignore
                }
            });
            urls.clear();
        };
    }, []);
    // Clean up created object URLs when files are removed or controlled fileList changes
    React.useEffect(() => {
        if (createdUrlsRef.current.size === 0)
            return;
        const activeUrls = new Set();
        resolvedFileList.forEach((f) => {
            if (f.thumbUrl)
                activeUrls.add(f.thumbUrl);
            if (f.url)
                activeUrls.add(f.url);
        });
        createdUrlsRef.current.forEach((url) => {
            if (!activeUrls.has(url)) {
                try {
                    URL.revokeObjectURL(url);
                }
                catch {
                    // ignore
                }
                createdUrlsRef.current.delete(url);
            }
        });
    }, [resolvedFileList]);
    const handleTriggerClick = React.useCallback(() => {
        if (disabled)
            return;
        inputRef.current?.click();
    }, [disabled]);
    const handleFileChange = React.useCallback(async (e) => {
        const rawFiles = Array.from(e.target.files || []);
        if (rawFiles.length === 0)
            return;
        // CRITICAL: reset input.value so re-selecting the identical file triggers onChange!
        e.target.value = '';
        const currentList = [...resolvedFileList];
        const newFiles = [];
        const availableSlots = typeof maxCount === 'number' ? Math.max(0, maxCount - currentList.length) : Infinity;
        let acceptedCount = 0;
        for (const file of rawFiles) {
            fileUidCounter += 1;
            const uid = `rc-upload-${Date.now()}-${fileUidCounter}`;
            let status = 'done';
            let errorMessage;
            // 1. Validation: accept logic check
            if (!isAcceptedFile(file, accept)) {
                status = 'error';
                errorMessage = 'Tệp không đúng định dạng cho phép';
            }
            // 2. Validation: maxSize check
            if (status !== 'error' && maxSize && file.size > maxSize) {
                status = 'error';
                errorMessage = `Dung lượng tệp vượt quá giới hạn (${formatFileSize(maxSize)})`;
            }
            // 3. Validation: maxCount check (reject new files if exceeding available quota, without silently dropping existing files)
            if (status !== 'error' && typeof maxCount === 'number') {
                if (acceptedCount >= availableSlots) {
                    status = 'error';
                    errorMessage = `Đã vượt quá số lượng tối đa (${maxCount} tệp)`;
                }
            }
            // 4. Validation: beforeUpload hook check
            if (status !== 'error' && beforeUpload) {
                try {
                    const res = await beforeUpload(file, currentList);
                    if (res === false) {
                        status = 'error';
                        errorMessage = 'Tải lên bị từ chối bởi quy tắc trước tải';
                    }
                    else if (typeof res === 'string') {
                        status = 'error';
                        errorMessage = res;
                    }
                }
                catch (err) {
                    status = 'error';
                    errorMessage = err?.message || 'Lỗi kiểm tra tệp';
                }
            }
            if (status === 'done') {
                acceptedCount += 1;
            }
            // Object URL preview for pictures or images (ONLY for valid accepted files)
            let thumbUrl;
            if (status !== 'error' && typeof window !== 'undefined' && window.URL && (file.type.startsWith('image/') || listType === 'picture')) {
                try {
                    thumbUrl = URL.createObjectURL(file);
                    createdUrlsRef.current.add(thumbUrl);
                }
                catch {
                    // ignore
                }
            }
            const uploadFile = {
                uid,
                name: file.name,
                size: file.size,
                type: file.type,
                status,
                percent: status === 'done' ? 100 : 0,
                originFileObj: file,
                thumbUrl,
                errorMessage,
            };
            newFiles.push(uploadFile);
        }
        // Always preserve currentList without slicing off existing items
        const nextFileList = [...currentList, ...newFiles];
        if (!isControlled) {
            setUncontrolledFileList(nextFileList);
        }
        if (newFiles.length > 0) {
            onChange?.({ file: newFiles[newFiles.length - 1], fileList: nextFileList });
        }
    }, [resolvedFileList, accept, maxSize, maxCount, beforeUpload, listType, isControlled, onChange]);
    const handleRemove = React.useCallback(async (fileToRemove) => {
        if (disabled)
            return;
        if (onRemove) {
            try {
                const canRemove = await onRemove(fileToRemove);
                if (canRemove === false)
                    return;
            }
            catch {
                return;
            }
        }
        // Revoke object URL
        if (fileToRemove.thumbUrl && createdUrlsRef.current.has(fileToRemove.thumbUrl)) {
            try {
                URL.revokeObjectURL(fileToRemove.thumbUrl);
                createdUrlsRef.current.delete(fileToRemove.thumbUrl);
            }
            catch {
                // ignore
            }
        }
        const nextFileList = resolvedFileList.filter((f) => f.uid !== fileToRemove.uid);
        if (!isControlled) {
            setUncontrolledFileList(nextFileList);
        }
        onChange?.({
            file: { ...fileToRemove, status: 'removed' },
            fileList: nextFileList,
        });
    }, [disabled, onRemove, resolvedFileList, isControlled, onChange]);
    return ((0, jsx_runtime_1.jsxs)("div", { ref: ref, id: id, className: [
            'ds-upload',
            disabled && 'ds-upload--disabled',
            className,
        ]
            .filter(Boolean)
            .join(' '), style: style, ...restProps, children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-upload__select", onClick: handleTriggerClick, children: [(0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "file", name: name, accept: accept, multiple: multiple, disabled: disabled, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby, "aria-describedby": ariaDescribedby, className: "ds-upload__input", onChange: handleFileChange }), children || ((0, jsx_runtime_1.jsx)(Button_1.Button, { variant: "secondary", leadingIcon: (0, jsx_runtime_1.jsx)(UploadIcon, {}), disabled: disabled, type: "button", children: "Ch\u1ECDn t\u1EC7p t\u1EA3i l\u00EAn" }))] }), showUploadList && resolvedFileList.length > 0 && ((0, jsx_runtime_1.jsx)("ul", { className: "ds-upload-list", role: "list", children: resolvedFileList.map((file) => {
                    const isError = file.status === 'error';
                    const isDone = file.status === 'done';
                    const isUploading = file.status === 'uploading';
                    if (listType === 'picture') {
                        return ((0, jsx_runtime_1.jsxs)("li", { className: [
                                'ds-upload-list__item',
                                'ds-upload-list__item--picture',
                                isError && 'ds-upload-list__item--error',
                                isDone && 'ds-upload-list__item--done',
                            ]
                                .filter(Boolean)
                                .join(' '), children: [(0, jsx_runtime_1.jsx)("div", { className: "ds-upload-list__item-thumbnail", children: file.thumbUrl ? ((0, jsx_runtime_1.jsx)("img", { src: file.thumbUrl, alt: file.name })) : ((0, jsx_runtime_1.jsx)(AttachmentIcon, {})) }), (0, jsx_runtime_1.jsxs)("div", { className: "ds-upload-list__item-meta", children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-upload-list__item-name", title: file.name, children: file.name }), file.size && ((0, jsx_runtime_1.jsx)("span", { className: "ds-upload-list__item-size", children: formatFileSize(file.size) })), isError && file.errorMessage && ((0, jsx_runtime_1.jsx)("span", { className: "ds-upload-list__item-error-msg", children: file.errorMessage })), isUploading && ((0, jsx_runtime_1.jsx)("div", { className: "ds-upload-list__item-progress", children: (0, jsx_runtime_1.jsx)("div", { className: "ds-upload-list__item-progress-bar", style: { width: `${file.percent || 50}%` } }) }))] }), (0, jsx_runtime_1.jsx)("div", { className: "ds-upload-list__item-actions", children: (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": `Xóa tệp ${file.name}`, className: "ds-upload-list__item-remove", onClick: () => handleRemove(file), disabled: disabled, children: (0, jsx_runtime_1.jsx)(DeleteIcon, {}) }) })] }, file.uid));
                    }
                    // Default listType === 'file'
                    return ((0, jsx_runtime_1.jsxs)("li", { className: [
                            'ds-upload-list__item',
                            isError && 'ds-upload-list__item--error',
                            isDone && 'ds-upload-list__item--done',
                            isUploading && 'ds-upload-list__item--uploading',
                        ]
                            .filter(Boolean)
                            .join(' '), children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-upload-list__item-content", children: [(0, jsx_runtime_1.jsxs)("div", { className: "ds-upload-list__item-info", children: [(0, jsx_runtime_1.jsx)("span", { className: "ds-upload-list__item-icon", children: (0, jsx_runtime_1.jsx)(AttachmentIcon, {}) }), (0, jsx_runtime_1.jsx)("span", { className: "ds-upload-list__item-name", title: file.name, children: file.name }), isError && file.errorMessage && ((0, jsx_runtime_1.jsx)("span", { className: "ds-upload-list__item-error-msg", children: file.errorMessage }))] }), isUploading && ((0, jsx_runtime_1.jsx)("div", { className: "ds-upload-list__item-progress", children: (0, jsx_runtime_1.jsx)("div", { className: "ds-upload-list__item-progress-bar", style: { width: `${file.percent || 50}%` } }) }))] }), (0, jsx_runtime_1.jsx)("div", { className: "ds-upload-list__item-actions", children: (0, jsx_runtime_1.jsx)("button", { type: "button", "aria-label": `Xóa tệp ${file.name}`, className: "ds-upload-list__item-remove", onClick: () => handleRemove(file), disabled: disabled, children: (0, jsx_runtime_1.jsx)(DeleteIcon, {}) }) })] }, file.uid));
                }) }))] }));
});
exports.Upload.displayName = 'Upload';
//# sourceMappingURL=Upload.js.map