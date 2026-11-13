import * as React from 'react';
export type UploadFileStatus = 'uploading' | 'done' | 'error' | 'removed';
export type UploadListType = 'file' | 'picture' | 'picture-card';
export interface UploadFile {
    uid: string;
    name: string;
    size?: number;
    type?: string;
    percent?: number;
    status?: UploadFileStatus;
    response?: any;
    error?: any;
    url?: string;
    thumbUrl?: string;
    originFileObj?: File;
    errorMessage?: string;
}
export interface UploadChangeParam {
    file: UploadFile;
    fileList: UploadFile[];
}
export interface UploadProps {
    /** Accepted file types string (e.g. '.png,.jpg,image/*') */
    accept?: string;
    /** Maximum file size in bytes */
    maxSize?: number;
    /** Maximum number of uploaded files allowed */
    maxCount?: number;
    /** Whether multiple file selection is enabled. Default: false */
    multiple?: boolean;
    /** Whether upload component is disabled */
    disabled?: boolean;
    /** List display type: 'file' or 'picture'. Default: 'file' */
    listType?: UploadListType;
    /** Controlled file list */
    fileList?: UploadFile[];
    /** Initial uncontrolled file list */
    defaultFileList?: UploadFile[];
    /** Callback fired when file selection, upload status, or removal changes */
    onChange?: (info: UploadChangeParam) => void;
    /** Callback fired before removing a file. Returning false cancels removal */
    onRemove?: (file: UploadFile) => boolean | void | Promise<boolean | void>;
    /** Callback fired before uploading. Return false or error string to reject */
    beforeUpload?: (file: File, fileList: UploadFile[]) => boolean | string | Promise<boolean | string>;
    /** Whether to render file list. Default: true */
    showUploadList?: boolean;
    /** Custom trigger button or node */
    children?: React.ReactNode;
    /** Accessible label for file input / trigger */
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    className?: string;
    style?: React.CSSProperties;
    id?: string;
    name?: string;
}
//# sourceMappingURL=Upload.types.d.ts.map