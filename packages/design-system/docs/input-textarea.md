# Airdata Design System — Input & Textarea Component Specification

**Phase**: 02C — Input & Textarea (Final Architecture Patch)  
**Status**: PROPOSED FOR FINAL REVIEW  
**Platforms**: Web (React 18.3+, Next.js 14+ compatible, TypeScript 5.6+, Tailwind CSS 3.x compatible)  
**Package**: `@airdata/design-system`  

---

## 1. Purpose & Overview

The **Input** and **Textarea** components are the foundational data-entry primitives for enterprise forms across Airdata products. They provide a unified, accessible, and token-driven text collection interface for flight management, dispatch operations, passenger manifest records, and enterprise administration.

- **Input**: Renders a native single-line `<input>` element. Intended for concise textual entry (names, email addresses, flight codes, phone numbers, numerical quantities).
- **Textarea**: Renders a native multi-line `<textarea>` element. Intended for long-form narrative content, operational remarks, flight plan routes, and incident logs.

Both components render within an integrated field composition that seamlessly manages visible labels, required markers, helper descriptions, and validation error messages with automated ARIA relationship wiring. They adhere strictly to the Phase 02A Component Contract, locked Foundation design tokens, and the canonical kebab-case component token naming grammar.

---

## 2. Input vs. Textarea Usage Guidelines

| Decision Factor | Use `Input` | Use `Textarea` |
| :--- | :--- | :--- |
| **Data Scope** | Single line, bounded length, structured syntax | Multi-line narrative, long notes, unstructured prose |
| **Typical Data** | Email, username, passport number, flight code, altitude | Operational remarks, flight dispatch briefing, safety incident report |
| **Vertical Growth** | Fixed single-line height (`min-height` baseline) | Expandable vertically via native drag handle or multi-line content |
| **Enter Key Behavior** | Submits form (or advances focus in custom flows) | Inserts a new line (`\n`) |
| **Native Steppers** | Supported when `type="number"` | Not applicable |

### When NOT to Use Either Component
- **Selections from discrete options**: Use future `Select` or `Combobox` (Phase deferred).
- **Boolean toggles**: Use future `Checkbox` or `Switch`.
- **Date & Time picker widgets**: Use future `DatePicker` / `TimePicker`.
- **File attachments**: Use future `FileUpload`.
- **Rich formatting**: Textarea is a plain-text control. Do not treat it as a WYSIWYG or markdown rich editor.

---

## 3. Component Anatomy & Internal Shared Field Support

The components feature an integrated field model using a private internal helper (`FieldShell`) that manages layout without exposing an unapproved public `Field` abstraction. Shared field styling consumes a dedicated private token namespace (`component.field-shell.*`), ensuring that `Textarea` has zero indirect dependency on `component.input.*`:

```
[ Field Root: <div class="ds-field ds-field--{size} [ds-field--invalid] [ds-field--disabled] [ds-field--readonly] {className}"> ]
  ├── [ Label Row: <label for="{controlId}" class="ds-field__label"> ]
  │     ├── <span class="ds-field__label-text">{label}</span>
  │     └── <span class="ds-field__required-marker" aria-hidden="true">*</span> (only if required={true})
  ├── [ Control Container: <div class="ds-field__control-container"> ]
  │     └── [ Native Control: <input> or <textarea> ]
  │           class: "ds-input ds-input--{size}" / "ds-textarea ds-textarea--{size} ds-textarea--resize-{resize}"
  │           id: {controlId}
  │           aria-invalid: "true" | undefined
  │           aria-describedby: "{consumerDesc} {controlId}-helper {controlId}-error"
  └── [ Feedback Container: <div class="ds-field__feedback"> ]
        ├── [ Helper Message: <p id="{controlId}-helper" class="ds-field__helper">{helperText}</p> ]
        └── [ Error Message: <p id="{controlId}-error" class="ds-field__error">{errorMessage}</p> ]
```

---

## 4. Accessible Name Contract & Hardened Type Safety

Every `Input` and `Textarea` must expose a computed accessible name to assistive technologies. The component contract enforces this via a mutually exclusive TypeScript discriminated union backed by a development-only runtime guard:

```typescript
/**
 * Valid visible label node excluding obvious non-rendering values (boolean, null, undefined).
 * Rich React elements (e.g. <span>Email <Badge>Required</Badge></span>) and strings remain supported.
 */
export type ValidLabelNode = Exclude<React.ReactNode, boolean | null | undefined>;

export type AccessibleNameProps =
  | {
      /** Visible field label rendered above control, associated via htmlFor */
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
```

### Guarantees vs. Limitations Matrix

| Verification Layer | What It Guarantees | What It CANNOT Guarantee (Boundary) |
| :--- | :--- | :--- |
| **TypeScript (Compile-Time)** | • Rejects `null`, `undefined`, `boolean` (`false`/`true`)<br>• Rejects missing label without `aria-label`/`aria-labelledby`<br>• Rejects conflicting combinations (`label` + `aria-label`)<br>• Rejects non-textual input types (e.g. `type="checkbox"`) | • Cannot reject literal `""` or whitespace strings because `string` is a wide primitive<br>• Cannot inspect dynamic runtime variables or JSX tree content |
| **Runtime Dev Guard (Non-Production)** | • Emits `console.warn` when visible label resolves to `""`, `"   "`, `null`, `undefined`, or `false`<br>• Alerts developer during local development without crashing | • Does not perform expensive deep DOM/JSX tree traversal<br>• Zero overhead in production builds (`process.env.NODE_ENV === 'production'`) |

### Valid Mechanisms
1. **Visible `<label>`** (Recommended): Providing `label="Họ và tên"` automatically renders a native `<label for="{controlId}">` programmatically bound to the control ID.
2. **Invisible `aria-label`**: For compact utility contexts (e.g. standalone search boxes in table headers), passing `aria-label="Tìm kiếm chuyến bay"` provides the accessible name directly on the control. No empty label element is rendered.
3. **External `aria-labelledby`**: When a label exists elsewhere in the DOM, passing `aria-labelledby="external-label-id"` references that DOM element.

### Strict Anti-Pattern
> [!CAUTION]
> A `placeholder` is **NEVER** an accessible name. Invocations supplying only a placeholder without `label`, `aria-label`, or `aria-labelledby` fail TypeScript compilation and build audits. Furthermore, providing both `label` and `aria-label` or `aria-labelledby` is rejected by TypeScript to prevent hidden naming mechanisms from accidentally overriding visible labels.

---

## 5. Label Behavior

- **Native Association**: Always renders `<label for="{controlId}">` referencing the exact `id` of the `<input>` or `<textarea>`.
- **Click Behavior**: Clicking any part of the visible label or required asterisk immediately activates native browser focus on the associated input control.
- **Long Labels & Diacritics**: Labels never truncate with ellipsis (`text-overflow: ellipsis`). Long multilingual text (including multi-accent Vietnamese characters such as `ế`, `ệ`, `ở`) wraps naturally with appropriate line-height (`1.25` for `text.label.sm` and `text.label.md`).
- **Typography**:
  - `sm`: Consumes locked semantic `text.label.sm` (`var(--ds-text-label-sm-*)` - 12px, font-weight 500 medium, line-height 1.25).
  - `md` & `lg`: Consumes locked semantic `text.label.md` (`var(--ds-text-label-md-*)` - 14px, font-weight 500 medium, line-height 1.25).

---

## 6. Helper Text Behavior

- **Purpose**: Provides proactive guidance, syntax hints, or constraints (e.g., `"Định dạng: HAN-SGN-01"`) before input is committed.
- **Programmatic Association**: Renders `<p id="{controlId}-helper" class="ds-field__helper">` and automatically registers `${controlId}-helper` into the control's `aria-describedby`.
- **Wrapping**: Wraps cleanly beneath the input without fixed-height clamping.
- **Typography**: Consumes locked semantic `text.caption` (`var(--ds-text-caption-*)` - 12px, font-weight 400 regular, line-height 1.500), colored in `--ds-color-text-secondary`.

---

## 7. Error Message Behavior

- **Purpose**: Communicates reactive validation failure when user input does not meet required constraints.
- **Programmatic Association**: Renders `<p id="{controlId}-error" class="ds-field__error">` and automatically registers `${controlId}-error` into `aria-describedby`.
- **Error Announcement Semantics**: Base Input/Textarea does NOT force a universal `role="alert"`. Base primitive responsibility is:
  1. Expose `aria-invalid="true"`.
  2. Associate error text through `aria-describedby`.
  3. Render visible error content.  
  Dynamic live-region error announcement belongs to a future form validation / banner / notification pattern, not an unconditional base primitive behavior.
- **Typography**: Consumes locked semantic `text.caption` (`var(--ds-text-caption-*)` - 12px, font-weight 400 regular, line-height 1.500), colored in `--ds-color-text-error`.

---

## 8. Required Semantics

- **Native Required**: When `required={true}`, the native HTML `required` boolean attribute is forwarded directly to the `<input>` or `<textarea>`.
- **Zero Redundancy**: Redundant `aria-required="true"` is **omitted** when the native `required` attribute is present, preventing double announcements in modern screen readers.
- **Visual Required Marker**:
  - Automatically renders an asterisk `<span class="ds-field__required-marker" aria-hidden="true">*</span>`.
  - Hidden from assistive technology via `aria-hidden="true"` because native `required` already communicates requirement semantics.
  - Positioned adjacent to label text with adequate spacing (`space.4`) without colliding with Vietnamese tone marks.
  - **Typography Inheritance**: Inherits `font-weight: inherit;` and `line-height: inherit;` directly from the parent label typography role (`text.label.sm` or `text.label.md`). Magic `line-height: 1` is completely eliminated.
  - **Color**: `--ds-color-text-error`.

---

## 9. Invalid State & Single Source of Truth

To eliminate any possibility of semantic or visual divergence (e.g., screen reader state = invalid while visual state = default), the Design System establishes an unambiguous **Single Source of Truth**:

$$\text{effectiveInvalid} = \text{Boolean}(\text{invalid} \lor (\text{meaningful errorMessage}))$$

- **Ownership**: The Design System strictly owns the rendered `aria-invalid`:
  ```tsx
  aria-invalid={effectiveInvalid ? 'true' : undefined}
  ```
- **Visual State**: Both the native control (`.ds-input--invalid`, `.ds-textarea--invalid`) and the field root (`.ds-field--invalid`) use this identical `effectiveInvalid` boolean.
- **Native Prop Omission**: `aria-invalid` is omitted from `InputProps` and `TextareaProps` to prevent consumers from creating conflicting states. Even if passed via untyped props, DS-owned `aria-invalid` overrides it.
- **Focus Ring Independence**: When an invalid field receives keyboard focus, the inner border remains red (`--ds-component-input-border-color-invalid`), indicating data invalidity. The outer focus ring renders in Airdata Green (`var(--ds-color-focus-ring)`), indicating active keyboard focus. Focus ring is never recolored red.

---

## 10. Disabled Semantics

- **Native Attribute**: Applies native HTML `disabled`.
- **Accessibility & Focus**: Native disabled controls are completely removed from the tab order and form submission payload.
- **Visual Appearance**:
  - Background: `--ds-component-input-background-disabled` (`var(--ds-color-background-disabled)`).
  - Border: `--ds-component-input-border-color-disabled` (`var(--ds-color-border-disabled)`).
  - Text: `--ds-component-input-text-color-disabled` (`var(--ds-color-text-disabled)`).
  - Cursor: Uses default browser disabled treatment without forcing aggressive `pointer-events: none` on labels.
- **Distinction from Readonly**: Disabled fields are unavailable for interaction. Readonly fields remain focusable and selectable.

---

## 11. Readonly Semantics

- **Native Attribute**: Applies native HTML `readOnly`.
- **Accessibility & Focus**:
  - Remains **in the keyboard Tab order**.
  - Users can focus the control, highlight, and copy its text content.
  - Native form submission includes the readonly value.
- **Visual Appearance (Tier 4 Component Tokens)**:
  - Input Background: `--ds-component-input-background-readonly` (`var(--ds-color-background-subtle)` / `#F1F5F9`).
  - Input Border: `--ds-component-input-border-color-readonly` (`var(--ds-color-border-default)` / `#E2E8F0`).
  - Textarea Background: `--ds-component-textarea-background-readonly` (`var(--ds-color-background-subtle)` / `#F1F5F9`).
  - Textarea Border: `--ds-component-textarea-border-color-readonly` (`var(--ds-color-border-default)` / `#E2E8F0`).
  - Does NOT look identical to disabled, avoiding user confusion.

---

## 12. Size Model & Geometry

Input and Textarea adhere to the canonical component size vocabulary: `sm`, `md`, and `lg`.

### Input Geometry Matrix
| Size | Min-Height Token | Source Value | Padding Inline | Padding Block | Typography Role | Use Case |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `sm` | `component.input.min-height.sm` | `{space.32}` (32px) | `{space.12}` (12px) | `{space.4}` (4px) | `body-sm` (14px) | Compact data tables, dense toolbars |
| `md` | `component.input.min-height.md` | `{space.40}` (40px) | `{space.16}` (16px) | `{space.8}` (8px) | `body-md` (16px) | **Standard default** for all forms |
| `lg` | `component.input.min-height.lg` | `{space.48}` (48px) | `{space.16}` (16px) | `{space.12}` (12px) | `body-md` (16px) | Touch-first mobile layouts, prominent search |

### Textarea Geometry Matrix
| Size | Min-Height Token | Spacing Primitive | Padding Inline | Padding Block | Default Rows | Typography Role |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `sm` | `component.textarea.min-height.sm` | `{space.64}` (64px) | `{space.12}` (12px) | `{space.8}` (8px) | 2 rows | `body-sm` (14px) |
| `md` | `component.textarea.min-height.md` | `{space.80}` (80px) | `{space.16}` (16px) | `{space.12}` (12px) | 3 rows | `body-md` (16px) |
| `lg` | `component.textarea.min-height.lg` | `{space.96}` (96px) | `{space.16}` (16px) | `{space.16}` (16px) | 4 rows | `body-md` (16px) |

### Min-Height vs. Fixed Height Decision
> [!IMPORTANT]
> **Input strictly utilizes `min-height` instead of fixed `height`.**  
> While locked Buttons use fixed heights for exact mechanical tap symmetry, text entry controls must accommodate:
> 1. **200% Browser Text Zoom**: Fixed height would clip descending diacritics or cause input text to collide with top/bottom boundaries.
> 2. **Multi-line Vietnamese Font Metrics**: Airdata UI tone marks (`ệ`, `ặ`, `ỗ`) require safe line-box breathing room.
> At 100% zoom, `min-height: 40px` with box-sizing produces an exact 40.0px bounding box, achieving 1:1 pixel alignment with locked Buttons.

---

## 13. Typography Mapping

Typography strictly consumes existing Phase 01C semantic roles. Zero arbitrary font sizes, weights, or line heights are declared:

| Part | Component Size | Semantic Token Role | Font Family | Size / Line-Height | Weight |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Label** | `sm` | `text.label.sm` | Airdata UI stack | 12px / 1.250 | 500 (Medium) |
| **Label** | `md`, `lg` | `text.label.md` | Airdata UI stack | 14px / 1.250 | 500 (Medium) |
| **Control Text** | `sm` | `text.body.sm` | Airdata UI stack | 14px / 1.500 | 400 (Regular) |
| **Control Text** | `md`, `lg` | `text.body.md` | Airdata UI stack | 16px / 1.500 | 400 (Regular) |
| **Placeholder** | `sm` | `text.body.sm` | Airdata UI stack | 14px / 1.500 | 400 (Regular) |
| **Placeholder** | `md`, `lg` | `text.body.md` | Airdata UI stack | 16px / 1.500 | 400 (Regular) |
| **Helper Text** | all sizes | `text.caption` | Airdata UI stack | 12px / 1.500 | 400 (Regular) |
| **Error Text** | all sizes | `text.caption` | Airdata UI stack | 12px / 1.500 | 400 (Regular) |

---

## 14. Width & Layout Behavior

- **Container Fill by Default**: The root `.ds-field` container and the native form control render with `width: 100%` and `display: block`.
- **No Arbitrary Max-Width**: The field naturally adopts the width of its parent grid column or layout container. Width is controlled by layout grids, not the input primitive.
- **No `fullWidth` prop required**: Since form controls fill their parent container by default, a redundant `fullWidth` prop is omitted.

---

## 15. Bounded Input Type Contract

The visual `Input` component is tailored specifically for text-entry controls. Non-textual native inputs (`checkbox`, `radio`, `range`, `color`, `file`, `hidden`) are rejected at both compile time and runtime:

```typescript
export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'search'
  | 'tel'
  | 'url'
  | 'number';
```

- **Safe Default**: `type="text"`.
- **`type="search"`**: Retains native browser search clearing without custom button markup.
- **`type="number"`**: Retains native stepper affordance and preserves `min`, `max`, `step` attributes.
- **`type="password"`**: Masks input. Reveal/hide toggles are deferred to a composite `PasswordField` pattern.

---

## 16. Textarea Resize & Rows Strategy

- **Default Resize**: `resize: vertical`. Horizontal resizing is disabled by default to prevent users from breaking grid column layouts.
- **Configurable `resize`**: Supports `'vertical' | 'none' | 'both' | 'horizontal'`.
- **Default `rows`**: `sm: 2`, `md: 3`, `lg: 4`.
- **Precedence Rule**: If a consumer passes an explicit `rows={6}`, it takes precedence over the default rows for that size tier. The min-height acts as a baseline floor.

---

## 17. Native Prop Forwarding Strategy

1. All legitimate native HTML attributes (`autoComplete`, `inputMode`, `enterKeyHint`, `pattern`, `maxLength`, `name`, `value`, `defaultValue`, `onChange`, `onFocus`, `onBlur`, etc.) pass directly to the `<input>` or `<textarea>`.
2. **Prop Ordering Invariant**: Spread `{...rest}` is evaluated first, followed by DS-enforced invariants (`id={controlId}`, `aria-invalid={isInvalid ? 'true' : rest['aria-invalid']}`, `disabled={disabled}`, `readOnly={readOnly}`, `required={required}`). Consumer overrides cannot break accessibility relationships.

---

## 18. `aria-describedby` Merging Algorithm

If a consumer passes an external `aria-describedby="external-tooltip"`, the internal engine merges it seamlessly with generated helper and error IDs without overriding the consumer relationship:

```typescript
const describedByParts = [
  rest['aria-describedby'],
  helperText ? helperId : undefined,
  isInvalid && errorMessage ? errorId : undefined,
]
  .filter(Boolean)
  .join(' ');

const ariaDescribedBy = describedByParts
  ? Array.from(new Set(describedByParts.split(/\s+/))).join(' ')
  : undefined;
```
Result: `aria-describedby="external-tooltip {controlId}-helper {controlId}-error"` with clean token deduplication.

---

## 19. Focus Behavior & Focus + Invalid Coexistence

### Locked Focus Geometry
In accordance with Phase 02A, focus follows the locked system-wide geometry:
- **Width**: `2px solid`
- **Offset**: `2px` (`outline-offset: 2px`)
- **Color**: `var(--ds-color-focus-ring)` (`#16610E` / Airdata Green on light surfaces)
- **Timing**: Immediate (`0ms` appearance, no outline animation)

### Coexistence with Invalid Border
> [!IMPORTANT]
> When an invalid field receives keyboard focus, **the focus ring is NOT recolored red**.
> - The **inner border** remains red (`--ds-component-input-border-color-invalid`), indicating data invalidity.
> - The **outer focus ring** renders in Airdata Green (`var(--ds-color-focus-ring)`), indicating active keyboard focus.
> 
> This maintains a strict separation of concerns between **State (Validation)** and **Activity (Keyboard Focus)**.

---

## 20. Form Integration

- Native `<form>` integration works out-of-the-box via standard `name`, `value`, `defaultValue`, `disabled`, and `required` attributes.
- Both controlled and uncontrolled usage patterns are fully supported without internal state interception.
- Clicking the label focuses the control; submitting a form triggers native validation if `required` or `pattern` is unmet.

---

## 21. React API Reference

### `InputProps`
```typescript
export type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'children' | 'aria-invalid'> &
  AccessibleNameProps & {
    /** Canonical size tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: 'sm' | 'md' | 'lg';
    /** Bounded textual input type. Default: 'text' */
    type?: InputType;
    /** Helper description text displayed beneath control */
    helperText?: React.ReactNode;
    /** Validation error message displayed beneath control */
    errorMessage?: React.ReactNode;
    /** Explicit invalid flag. Default: false */
    invalid?: boolean;
    /** Class name applied to the outer field root container */
    className?: string;
    /** Class name applied directly to the native <input> control */
    controlClassName?: string;
  };
```

### `TextareaProps`
```typescript
export type TextareaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'aria-invalid'> &
  AccessibleNameProps & {
    /** Canonical size tier ('sm' | 'md' | 'lg'). Default: 'md' */
    size?: 'sm' | 'md' | 'lg';
    /** Resize behavior ('vertical' | 'none' | 'both' | 'horizontal'). Default: 'vertical' */
    resize?: 'vertical' | 'none' | 'both' | 'horizontal';
    /** Helper description text displayed beneath control */
    helperText?: React.ReactNode;
    /** Validation error message displayed beneath control */
    errorMessage?: React.ReactNode;
    /** Explicit invalid flag. Default: false */
    invalid?: boolean;
    /** Class name applied to the outer field root container */
    className?: string;
    /** Class name applied directly to the native <textarea> control */
    controlClassName?: string;
  };
```

---

## 22. Component Token Mapping

All tokens are defined in canonical kebab-case within `src/tokens/components/`:

### 1. `input.json` (`component.input.*`)
```json
{
  "component": {
    "input": {
      "background": {
        "default": { "$value": "{color.background.default}" },
        "disabled": { "$value": "{color.background.disabled}" },
        "readonly": { "$value": "{color.background.subtle}" }
      },
      "text-color": {
        "default": { "$value": "{color.text.primary}" },
        "disabled": { "$value": "{color.text.disabled}" }
      },
      "placeholder": {
        "text-color": { "$value": "{color.text.tertiary}" }
      },
      "border-color": {
        "default": { "$value": "{color.border.default}" },
        "hover": { "$value": "{color.border.strong}" },
        "invalid": { "$value": "{color.border.error}" },
        "disabled": { "$value": "{color.border.disabled}" },
        "readonly": { "$value": "{color.border.default}" }
      },
      "border-width": { "$value": "{border.width.1}" },
      "min-height": {
        "sm": { "$value": "{space.32}" },
        "md": { "$value": "{space.40}" },
        "lg": { "$value": "{space.48}" }
      },
      "padding-inline": {
        "sm": { "$value": "{space.12}" },
        "md": { "$value": "{space.16}" },
        "lg": { "$value": "{space.16}" }
      },
      "padding-block": {
        "sm": { "$value": "{space.4}" },
        "md": { "$value": "{space.8}" },
        "lg": { "$value": "{space.12}" }
      },
      "radius": {
        "sm": { "$value": "{theme.radius.sm}" },
        "md": { "$value": "{theme.radius.md}" },
        "lg": { "$value": "{theme.radius.md}" }
      },
      "duration": { "$value": "{motion.duration.fast}" },
      "easing": { "$value": "{motion.easing.standard}" }
    }
  }
}
```

### 2. `textarea.json` (`component.textarea.*`)
```json
{
  "component": {
    "textarea": {
      "background": {
        "default": { "$value": "{color.background.default}" },
        "disabled": { "$value": "{color.background.disabled}" },
        "readonly": { "$value": "{color.background.subtle}" }
      },
      "text-color": {
        "default": { "$value": "{color.text.primary}" },
        "disabled": { "$value": "{color.text.disabled}" }
      },
      "placeholder": {
        "text-color": { "$value": "{color.text.tertiary}" }
      },
      "border-color": {
        "default": { "$value": "{color.border.default}" },
        "hover": { "$value": "{color.border.strong}" },
        "invalid": { "$value": "{color.border.error}" },
        "disabled": { "$value": "{color.border.disabled}" },
        "readonly": { "$value": "{color.border.default}" }
      },
      "border-width": { "$value": "{border.width.1}" },
      "min-height": {
        "sm": { "$value": "{space.64}" },
        "md": { "$value": "{space.80}" },
        "lg": { "$value": "{space.96}" }
      },
      "padding-inline": {
        "sm": { "$value": "{space.12}" },
        "md": { "$value": "{space.16}" },
        "lg": { "$value": "{space.16}" }
      },
      "padding-block": {
        "sm": { "$value": "{space.8}" },
        "md": { "$value": "{space.12}" },
        "lg": { "$value": "{space.16}" }
      },
      "radius": {
        "sm": { "$value": "{theme.radius.sm}" },
        "md": { "$value": "{theme.radius.md}" },
        "lg": { "$value": "{theme.radius.md}" }
      },
      "duration": { "$value": "{motion.duration.fast}" },
      "easing": { "$value": "{motion.easing.standard}" }
    }
  }
}
```

### 3. `field-shell.json` (INTERNAL Private Shared Infrastructure: `component.field-shell.*`)
```json
{
  "$description": "INTERNAL PRIVATE shared field-support infrastructure tokens for Airdata Design System. Consumed by internal FieldShell only. Not a public Field component.",
  "component": {
    "field-shell": {
      "label-gap": { "$value": "{space.4}" },
      "feedback-gap": { "$value": "{space.4}" },
      "label": {
        "text-color": { "$value": "{color.text.secondary}" }
      },
      "helper": {
        "text-color": { "$value": "{color.text.tertiary}" }
      },
      "error": {
        "text-color": { "$value": "{color.text.error}" }
      }
    }
  }
}
```

---

## 23. Figma Component Architecture Proposal

When building the Airdata Figma Library, avoid Cartesian-product variant explosion:

### Proposed Figma Component Structure
- **Component**: `Input` / `Textarea`
- **Variants**:
  - `Size`: `sm` | `md` (Default) | `lg`
- **Component Properties (Booleans)**:
  - `Has Label`: `true` | `false`
  - `Required`: `true` | `false`
  - `Has Helper`: `true` | `false`
  - `Has Error`: `true` | `false`
- **Component Properties (Strings)**:
  - `Label Text`: `"Nhãn trường"`
  - `Value / Placeholder`: `"Nội dung nhập..."`
  - `Helper Text`: `"Văn bản hướng dẫn"`
  - `Error Message`: `"Thông báo lỗi"`
- **Component States (Interactive Variants)**:
  - `State`: `Default` | `Hover` | `Focus` | `Invalid` | `Invalid + Focus` | `Disabled` | `Readonly`

---

## 24. Production Anti-Patterns

1. **NEVER use placeholder as the sole label**: Screen readers do not reliably announce placeholders as field names, and placeholders vanish once typing begins.
2. **NEVER recolor the focus ring red**: Focus communicates keyboard activation; red border communicates validation failure. Keep them independent.
3. **NEVER turn readonly into disabled**: If a user needs to select or copy flight information, use `readOnly`, not `disabled`.
4. **NEVER clamp error messages with ellipsis**: Truncating a validation message hides the instructions required to fix the error.
5. **NEVER declare `aria-required="true"` on native `required` inputs**: This causes repetitive screen-reader speech.
6. **NEVER use `Input` for checkboxes or radio buttons**: Checkbox and Radio have distinct keyboard and ARIA models and belong in separate phases.
7. **NEVER suppress browser autofill without strong justification**: Disabling autocomplete hurts enterprise data entry velocity.

---

## 25. QA Verification Checklist

- [x] Native `<input>` and `<textarea>` elements rendered.
- [x] Accessible name contract enforced at compile-time via TypeScript.
- [x] Default type is `'text'`.
- [x] Non-textual types (`checkbox`, `radio`, `file`) rejected.
- [x] Stable React 18 `useId()` generated for label/control pairing.
- [x] Consumer `aria-describedby` preserved and deduplicated with helper/error IDs.
- [x] Effective invalid rule: `invalid={true}` OR `errorMessage` triggers `aria-invalid="true"`.
- [x] Error message associated via `aria-describedby` without universal `role="alert"`.
- [x] Locked focus geometry: `2px solid var(--ds-color-focus-ring)`, `2px offset`.
- [x] Invalid border and outer focus ring coexist cleanly.
- [x] Min-height geometry tested at 200% browser text zoom.
- [x] Textarea min-heights derived from locked spacing primitives (`space.64`, `space.80`, `space.96`).
- [x] Textarea vertical resize enforced by default.
- [x] Vietnamese typography and tone marks wrap without vertical clipping.
- [x] Button adjacency pixel alignment verified across sm (32px), md (40px), lg (48px).
- [x] Zero raw hex values and zero `transition: all` in component CSS.
- [x] Private `FieldShell` helper remains unexported.
- [x] Next.js 14 App Router compatibility verified via real production build.
- [x] Locked Foundations (01A–01H) and Locked Components (02B) remain 100% unchanged.

---

## 26. Deferred Future Compositions

The following composite controls are explicitly deferred to future phases:
- `Field` / `FormField` / `FormGroup` (public composition primitives)
- `SearchInput` (with built-in clear action and search icon)
- `PasswordInput` (with reveal/hide toggle)
- `NumberInput` (with custom stepper increment/decrement buttons)
- `InputGroup` / `InputAddon` (leading/trailing icon containers, currency adornments)
- `CharacterCounter` (live string length counter for textareas)

---

## 27. Governance & Pending Human Decisions

Input and Textarea remain **PROPOSED FOR REVIEW**. Automated test suites confirm technical invariants, but formal component lock requires explicit human review and sign-off on:
1. **API Approval**: Acceptance of mutually exclusive `AccessibleNameProps` discriminated union and omission of `aria-invalid` from public props.
2. **Geometry Approval**: Acceptance of `min-height` (sm: 32px, md: 40px, lg: 48px) and Textarea baseline tiers (sm: 64px, md: 80px, lg: 96px).
3. **Visual Hierarchy Approval**: Visual validation of label (`text.label.sm` / `text.label.md`), helper/error (`text.caption`), and focus ring coexistence on light surfaces.
4. **Final Component Lock**: Formal promotion from PROPOSED FOR REVIEW to LOCKED status.
