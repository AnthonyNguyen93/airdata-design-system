import * as React from 'react';
import { SkeletonProps, SkeletonButtonProps, SkeletonAvatarProps, SkeletonInputProps, SkeletonImageProps, SkeletonNodeProps } from './Skeleton.types';
declare const SkeletonButton: React.FC<SkeletonButtonProps>;
declare const SkeletonAvatar: React.FC<SkeletonAvatarProps & {
    active?: boolean;
}>;
declare const SkeletonInput: React.FC<SkeletonInputProps>;
declare const SkeletonImage: React.FC<SkeletonImageProps>;
declare const SkeletonNode: React.FC<SkeletonNodeProps>;
export interface SkeletonComponent extends React.ForwardRefExoticComponent<SkeletonProps & React.RefAttributes<HTMLDivElement>> {
    Button: typeof SkeletonButton;
    Avatar: typeof SkeletonAvatar;
    Input: typeof SkeletonInput;
    Image: typeof SkeletonImage;
    Node: typeof SkeletonNode;
}
export declare const Skeleton: SkeletonComponent;
export {};
//# sourceMappingURL=Skeleton.d.ts.map