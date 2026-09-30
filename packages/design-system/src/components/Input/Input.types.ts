import * as React from 'react';

export type InputSize = 'sm' | 'md' | 'lg';

export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number';

/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 * Rich React elements (e.g. <span>Email <Badge>Required</Badge></span>) and strings remain supported.
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;

export type InputAccessibleNameProps =
  | {
      /** Visible label rendered above control, associated via htmlFor */
      label: ValidLabelNode;
      'aria-label'?: never;
      'aria-labelledby'?: never;
    }
  | {
      label?: never;
      /** Screen-reader accessible name when no visible label exists */
      'aria-label': string;
      'aria-labelledby'?: never;
    }
  | {
      label?: never;
      'aria-label'?: never;
      /** DOM ID reference to an external labeling element */
      'aria-labelledby': string;
    };

export interface InputBaseProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type' | 'children' | 'aria-invalid'
  > {
  /** Design System size tier ('sm' | 'md' | 'lg'). Default: 'md' */
  size?: InputSize;
  /** Bounded textual input type. Default: 'text' */
  type?: InputType;
  /** Helper hint message displayed below control */
  helperText?: React.ReactNode;
  /** Error validation message displayed when invalid */
  errorMessage?: React.ReactNode;
  /** Explicit invalid flag */
  invalid?: boolean;
  /** Optional class name for the outer field root container */
  className?: string;
  /** Optional class name applied directly to the native <input> element */
  controlClassName?: string;
}

export type InputProps = InputBaseProps & InputAccessibleNameProps;
