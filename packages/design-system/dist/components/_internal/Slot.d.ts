import * as React from 'react';
export declare function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T>;
export declare function composeEventHandlers<E extends React.SyntheticEvent | Event>(originalHandler?: (event: E) => void, ourHandler?: (event: E) => void, { checkForDefaultPrevented }?: {
    checkForDefaultPrevented?: boolean | undefined;
}): (event: E) => void;
//# sourceMappingURL=Slot.d.ts.map