import * as React from 'react';
export type SliderSingleValue = number;
export type SliderRangeValue = [number, number];
export type SliderValue = SliderSingleValue | SliderRangeValue;
export interface SliderMarkItem {
    style?: React.CSSProperties;
    label: React.ReactNode;
}
export type SliderMarks = Record<number, React.ReactNode | SliderMarkItem>;
export interface SliderProps {
    /** Whether the slider is a dual-thumb range slider. Default: false */
    range?: boolean;
    /** Minimum selectable value. Default: 0 */
    min?: number;
    /** Maximum selectable value. Default: 100 */
    max?: number;
    /** Step granularity. Can be decimal (e.g. 0.1). Default: 1 */
    step?: number;
    /** Controlled value (number for single, [number, number] for range) */
    value?: SliderValue;
    /** Initial uncontrolled value. Default: 0 (or [0, 100] for range) */
    defaultValue?: SliderValue;
    /** Callback fired as value changes */
    onChange?: (value: any) => void;
    /** Callback fired when dragging ends or click commits */
    onAfterChange?: (value: any) => void;
    /** Whether slider is disabled */
    disabled?: boolean;
    /** Tick marks and labels displayed along the rail */
    marks?: SliderMarks;
    /** Leading icon (e.g. Frown icon from Figma) */
    prefixIcon?: React.ReactNode;
    /** Trailing icon (e.g. Smile icon from Figma) */
    suffixIcon?: React.ReactNode;
    /** Accessible label for single slider or [thumb0, thumb1] for range */
    'aria-label'?: string | [string, string];
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    className?: string;
    style?: React.CSSProperties;
    id?: string;
}
//# sourceMappingURL=Slider.types.d.ts.map