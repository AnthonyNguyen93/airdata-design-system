import * as React from 'react';
export interface RateProps {
    /** Total number of rating items. Default: 5 */
    count?: number;
    /** Current rating value (controlled) */
    value?: number;
    /** Initial rating value (uncontrolled). Default: 0 */
    defaultValue?: number;
    /** Callback fired when rating value is committed */
    onChange?: (value: number) => void;
    /** Callback fired when hovering over rating items without commit */
    onHoverChange?: (value: number) => void;
    /** Whether half-star ratings (0.5 steps) are permitted. Default: false */
    allowHalf?: boolean;
    /** Whether clicking currently selected value clears to 0. Default: true */
    allowClear?: boolean;
    /** Whether rating is interactive. If true, interactions are disabled */
    disabled?: boolean;
    /** Whether rating is read-only. Cannot be modified but focusable/read */
    readOnly?: boolean;
    /** Custom character or icon. Default: standard star SVG */
    character?: React.ReactNode | ((props: {
        index: number;
        value: number;
    }) => React.ReactNode);
    /** Optional tooltips for each rating level */
    tooltips?: string[];
    /** Accessible label for screen readers */
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    className?: string;
    style?: React.CSSProperties;
    id?: string;
    name?: string;
}
//# sourceMappingURL=Rate.types.d.ts.map