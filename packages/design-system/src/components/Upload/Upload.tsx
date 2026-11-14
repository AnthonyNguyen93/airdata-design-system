'use client';

import * as React from 'react';
import { UploadProps, UploadFile, UploadChangeParam } from './Upload.types';
import { Button } from '../Button';

// Internal Attachment SVG icon matching Figma 14x14
const AttachmentIcon: React.FC = () => (
  <svg
    viewBox="0 0 14 14"
    width="14"
    height="14"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M11.5 6.5l-5.65 5.65a3.18 3.18 0 01-4.5-4.5l6.36-6.36a2.12 2.12 0 013 3L4.35 10.65a1.06 1.06 0 01-1.5-1.5L8.5 3.5l.71.71-5.65 5.65a.06.06 0 000 .09.06.06 0 00.09 0l6.36-6.36a1.12 1.12 0 00-1.59-1.59L2.06 8.35a2.18 2.18 0 003.09 3.09L10.79 5.8l.71.7z" />
  </svg>
);

// Internal Delete/Close SVG icon matching Figma 14x14
const DeleteIcon: React.FC = () => (
  <svg
    viewBox="0 0 14 14"
    width="14"
    height="14"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M2.5 3.5h9v1h-9v-1zm1 2h7v7a1 1 0 01-1 1h-5a1 1 0 01-1-1v-7zm2 1.5v4.5h1V7h-1zm2 0v4.5h1V7h-1zm-2.5-5h4l-.5-1h-3l-.5 1z" />
  </svg>
);

// Internal Upload Arrow SVG icon matching Figma 14x14
const UploadIcon: React.FC = () => (
  <svg
    viewBox="0 0 14 14"
    width="14"
    height="14"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M7 1.5l3.5 3.5h-2.5v5h-2v-5H3.5L7 1.5zm-5 9.5h10v1.5H2V11z" />
  </svg>
);

// File validation helper
function isAcceptedFile(file: File, accept?: string): boolean {
  if (!accept) return true;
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

function formatFileSize(bytes?: number): string {
  if (bytes === undefined || bytes === null || isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

let fileUidCounter = 0;

export const Upload = React.forwardRef<HTMLDivElement, UploadProps>(
  (
    {
      accept,
      maxSize,
      maxCount,
      multiple = false,
      disabled = false,
      listType = 'file',
      fileList: controlledFileList,
      defaultFileList = [],
      onChange,
      onRemove,
      beforeUpload,
      showUploadList = true,
      children,
      'aria-label': ariaLabel = 'Tải lên tập tin',
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      className,
      style,
      id,
      name = 'file',
      ...restProps
    },
    ref
  ) => {
    const isControlled = controlledFileList !== undefined;
    const [uncontrolledFileList, setUncontrolledFileList] = React.useState<UploadFile[]>(defaultFileList);
    const resolvedFileList = isControlled ? controlledFileList! : uncontrolledFileList;

    const inputRef = React.useRef<HTMLInputElement>(null);
    const createdUrlsRef = React.useRef<Set<string>>(new Set());

    // Clean up created object URLs on unmount
    React.useEffect(() => {
      const urls = createdUrlsRef.current;
      return () => {
        urls.forEach((u) => {
          try {
            URL.revokeObjectURL(u);
          } catch {
            // ignore
          }
        });
        urls.clear();
      };
    }, []);

    // Clean up created object URLs when files are removed or controlled fileList changes
    React.useEffect(() => {
      if (createdUrlsRef.current.size === 0) return;
      const activeUrls = new Set<string>();
      resolvedFileList.forEach((f) => {
        if (f.thumbUrl) activeUrls.add(f.thumbUrl);
        if (f.url) activeUrls.add(f.url);
      });

      createdUrlsRef.current.forEach((url) => {
        if (!activeUrls.has(url)) {
          try {
            URL.revokeObjectURL(url);
          } catch {
            // ignore
          }
          createdUrlsRef.current.delete(url);
        }
      });
    }, [resolvedFileList]);

    const handleTriggerClick = React.useCallback(() => {
      if (disabled) return;
      inputRef.current?.click();
    }, [disabled]);

    const handleFileChange = React.useCallback(
      async (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawFiles = Array.from(e.target.files || []);
        if (rawFiles.length === 0) return;

        // CRITICAL: reset input.value so re-selecting the identical file triggers onChange!
        e.target.value = '';

        const currentList = [...resolvedFileList];
        const newFiles: UploadFile[] = [];
        const availableSlots = typeof maxCount === 'number' ? Math.max(0, maxCount - currentList.length) : Infinity;
        let acceptedCount = 0;

        for (const file of rawFiles) {
          fileUidCounter += 1;
          const uid = `rc-upload-${Date.now()}-${fileUidCounter}`;

          let status: UploadFile['status'] = 'done';
          let errorMessage: string | undefined;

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
              } else if (typeof res === 'string') {
                status = 'error';
                errorMessage = res;
              }
            } catch (err: any) {
              status = 'error';
              errorMessage = err?.message || 'Lỗi kiểm tra tệp';
            }
          }

          if (status === 'done') {
            acceptedCount += 1;
          }

          // Object URL preview for pictures or images (ONLY for valid accepted files)
          let thumbUrl: string | undefined;
          if (status !== 'error' && typeof window !== 'undefined' && window.URL && (file.type.startsWith('image/') || listType === 'picture')) {
            try {
              thumbUrl = URL.createObjectURL(file);
              createdUrlsRef.current.add(thumbUrl);
            } catch {
              // ignore
            }
          }

          const uploadFile: UploadFile = {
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
      },
      [resolvedFileList, accept, maxSize, maxCount, beforeUpload, listType, isControlled, onChange]
    );

    const handleRemove = React.useCallback(
      async (fileToRemove: UploadFile) => {
        if (disabled) return;

        if (onRemove) {
          try {
            const canRemove = await onRemove(fileToRemove);
            if (canRemove === false) return;
          } catch {
            return;
          }
        }

        // Revoke object URL
        if (fileToRemove.thumbUrl && createdUrlsRef.current.has(fileToRemove.thumbUrl)) {
          try {
            URL.revokeObjectURL(fileToRemove.thumbUrl);
            createdUrlsRef.current.delete(fileToRemove.thumbUrl);
          } catch {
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
      },
      [disabled, onRemove, resolvedFileList, isControlled, onChange]
    );

    return (
      <div
        ref={ref}
        id={id}
        className={[
          'ds-upload',
          disabled && 'ds-upload--disabled',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={style}
        {...restProps}
      >
        <div className="ds-upload__select" onClick={handleTriggerClick}>
          <input
            ref={inputRef}
            type="file"
            name={name}
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={ariaDescribedby}
            className="ds-upload__input"
            onChange={handleFileChange}
          />
          {children || (
            <Button
              variant="secondary"
              leadingIcon={<UploadIcon />}
              disabled={disabled}
              type="button"
            >
              Chọn tệp tải lên
            </Button>
          )}
        </div>

        {showUploadList && resolvedFileList.length > 0 && (
          <ul className="ds-upload-list" role="list">
            {resolvedFileList.map((file) => {
              const isError = file.status === 'error';
              const isDone = file.status === 'done';
              const isUploading = file.status === 'uploading';

              if (listType === 'picture') {
                return (
                  <li
                    key={file.uid}
                    className={[
                      'ds-upload-list__item',
                      'ds-upload-list__item--picture',
                      isError && 'ds-upload-list__item--error',
                      isDone && 'ds-upload-list__item--done',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="ds-upload-list__item-thumbnail">
                      {file.thumbUrl ? (
                        <img src={file.thumbUrl} alt={file.name} />
                      ) : (
                        <AttachmentIcon />
                      )}
                    </div>
                    <div className="ds-upload-list__item-meta">
                      <span className="ds-upload-list__item-name" title={file.name}>
                        {file.name}
                      </span>
                      {file.size && (
                        <span className="ds-upload-list__item-size">
                          {formatFileSize(file.size)}
                        </span>
                      )}
                      {isError && file.errorMessage && (
                        <span className="ds-upload-list__item-error-msg">
                          {file.errorMessage}
                        </span>
                      )}
                      {isUploading && (
                        <div className="ds-upload-list__item-progress">
                          <div
                            className="ds-upload-list__item-progress-bar"
                            style={{ width: `${file.percent || 50}%` }}
                          />
                        </div>
                      )}
                    </div>
                    <div className="ds-upload-list__item-actions">
                      <button
                        type="button"
                        aria-label={`Xóa tệp ${file.name}`}
                        className="ds-upload-list__item-remove"
                        onClick={() => handleRemove(file)}
                        disabled={disabled}
                      >
                        <DeleteIcon />
                      </button>
                    </div>
                  </li>
                );
              }

              // Default listType === 'file'
              return (
                <li
                  key={file.uid}
                  className={[
                    'ds-upload-list__item',
                    isError && 'ds-upload-list__item--error',
                    isDone && 'ds-upload-list__item--done',
                    isUploading && 'ds-upload-list__item--uploading',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="ds-upload-list__item-content">
                    <div className="ds-upload-list__item-info">
                      <span className="ds-upload-list__item-icon">
                        <AttachmentIcon />
                      </span>
                      <span className="ds-upload-list__item-name" title={file.name}>
                        {file.name}
                      </span>
                      {isError && file.errorMessage && (
                        <span className="ds-upload-list__item-error-msg">
                          {file.errorMessage}
                        </span>
                      )}
                    </div>
                    {isUploading && (
                      <div className="ds-upload-list__item-progress">
                        <div
                          className="ds-upload-list__item-progress-bar"
                          style={{ width: `${file.percent || 50}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="ds-upload-list__item-actions">
                    <button
                      type="button"
                      aria-label={`Xóa tệp ${file.name}`}
                      className="ds-upload-list__item-remove"
                      onClick={() => handleRemove(file)}
                      disabled={disabled}
                    >
                      <DeleteIcon />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }
);

Upload.displayName = 'Upload';
