# Airdata Design System — Selection Controls Specification

**Phase 02D — Checkbox, Radio, and Switch**  
**Status:** PROPOSED FOR REVIEW  
**Platforms:** React 18, Next.js 14 App Router, TypeScript, Modern Web Browsers  

---

## 1. Purpose
Selection controls allow enterprise users to configure binary options, make mutually exclusive selections among discrete alternatives, and toggle instant settings within operational Airdata workflows.

This specification governs three public production primitives:
- **`Checkbox`**: Binary selection, multi-select sets, and hierarchical indeterminate states.
- **`Radio`**: Mutually exclusive single selection among a defined set of options.
- **`Switch`**: Immediate binary on/off state representing a live operational setting.

---

## 2. Checkbox vs Radio vs Switch Decision Guidance

| Criteria | Checkbox | Radio | Switch |
| :--- | :--- | :--- | :--- |
| **Selection Model** | Independent binary choice or multi-select set. | Mutually exclusive single choice among &ge;2 options. | Binary on/off toggle. |
| **Commit Timing** | Requires explicit form submission (Save, Submit). | Requires explicit form submission (Save, Submit). | Immediate effect upon activation (live operational setting). |
| **Mixed State** | Supports hierarchical `indeterminate` (mixed). | Does not support mixed state. | Does not support mixed state. |
| **Form Submission** | Submits `name=value` when checked; omitted when unchecked. | Submits selected `name=value`; omitted if none selected. | Submits `name=value` when on; omitted when off. |
| **Semantics** | Native `<input type="checkbox">` | Native `<input type="radio">` | Native `<input type="checkbox" role="switch">` |
| **Wording Convention** | "I agree to...", "Include telemetry" | Direct option nouns ("Email", "SMS", "ACARS") | Setting nouns ("Auto-sync", "Night mode") |

---

## 3. Checkbox Anatomy
A Checkbox consists of:
1. **Root Container (`.ds-selection`)**: Outer `<div>` containing the interactive row and sibling feedback.
2. **Interactive Main Row (`.ds-selection__main`)**: Native `<label for="{controlId}">` clickable hit container.
3. **Control Slot (`.ds-selection__control`)**:
   - Phrasing `<span>` containing native `<input type="checkbox">` (`.ds-checkbox__input`, receives `controlClassName`).
   - Styled visual box (`.ds-checkbox__indicator`): rounded square (`theme.radius.sm`).
   - Visual marks: inline SVG checkmark (`.ds-checkbox__mark--check`) and indeterminate horizontal dash (`.ds-checkbox__mark--dash`).
4. **Label Slot (`.ds-selection__label`)**:
   - Phrasing `<span>` containing visible label text (`.ds-selection__label-text`).
   - Optional required asterisk marker (`.ds-selection__required-marker`).
5. **Feedback Slot (`.ds-selection__feedback`)**:
   - Sibling `<div>` outside `<label>` containing optional helper text (`.ds-selection__helper`) and error validation text (`.ds-selection__error`).

---

## 4. Radio Anatomy
A Radio consists of:
1. **Root Container (`.ds-selection`)**: Outer `<div>` containing the interactive row and sibling feedback.
2. **Interactive Main Row (`.ds-selection__main`)**: Native `<label for="{controlId}">` clickable hit container.
3. **Control Slot (`.ds-selection__control`)**:
   - Phrasing `<span>` containing native `<input type="radio">` (`.ds-radio__input`, receives `controlClassName`).
   - Styled circular indicator (`.ds-radio__indicator`): circle (`theme.radius.full`).
   - Inner selected dot (`.ds-radio__dot`): centered circular fill.
4. **Label Slot (`.ds-selection__label`)**:
   - Phrasing `<span>` containing option label text (`.ds-selection__label-text`).
5. **Feedback Slot (`.ds-selection__feedback`)**:
   - Sibling `<div>` outside `<label>` containing optional helper text (`.ds-selection__helper`). Radio primitives strictly omit individual error validation.

---

## 5. Switch Anatomy
A Switch consists of:
1. **Root Container (`.ds-selection`)**: Outer `<div>` containing the interactive row and sibling feedback.
2. **Interactive Main Row (`.ds-selection__main`)**: Native `<label for="{controlId}">` clickable hit container.
3. **Control Slot (`.ds-selection__control`)**:
   - Phrasing `<span>` containing native `<input type="checkbox" role="switch">` (`.ds-switch__input`, receives `controlClassName`).
   - Styled pill track (`.ds-switch__track`): pill (`theme.radius.full`).
   - Sliding circular thumb (`.ds-switch__thumb`): circular white thumb with resting elevation shadow (`component.switch.thumb.shadow`).
4. **Label Slot (`.ds-selection__label`)**:
   - Phrasing `<span>` containing setting title label (`.ds-selection__label-text`).
5. **Feedback Slot (`.ds-selection__feedback`)**:
   - Sibling `<div>` outside `<label>` containing optional helper text (`.ds-selection__helper`) and error validation text (`.ds-selection__error`).

---

## 6. Accessible-Name Strategy
Every selection control must expose an accessible name to assistive technologies through one of three mutually exclusive mechanisms:
1. **Visible Label (`label`)**: Content rendered as visible text, automatically wrapped in `<label htmlFor={controlId}>`.
2. **Accessible Label (`aria-label`)**: Screen-reader string used when design constraints forbid visible text (e.g., table row selection).
3. **Labelled By (`aria-labelledby`)**: DOM ID reference to an existing external heading or label element.

TypeScript strictly prevents passing multiple naming mechanisms or omitting all naming mechanisms. Development-only runtime guards warn if `label` evaluates to empty string or whitespace.

---

## 7. Description & Error Strategy
Helper hints and error messages are associated via `aria-describedby`:
- Helper text ID: `${controlId}-helper`
- Error message ID: `${controlId}-error`
- Consumer-supplied `aria-describedby` IDs are preserved and merged without duplicates.
- Radio primitives support `helperText`, but **omit `errorMessage`**. Group-level validation belongs to the enclosing `<fieldset>` / `<legend>`.

---

## 8. Size Geometry

| Component | Tier | Visual Indicator Size | Row Min-Height (Hit Target) | Indicator Radius | Token Alias |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Checkbox** | `sm` | 16px × 16px | 32px (`space.32`) | 4px (`theme.radius.sm`) | `component.checkbox.indicator.size.sm` |
| **Checkbox** | `md` | 20px × 20px | 40px (`space.40`) | 4px (`theme.radius.sm`) | `component.checkbox.indicator.size.md` |
| **Checkbox** | `lg` | 24px × 24px | 48px (`space.48`) | 4px (`theme.radius.sm`) | `component.checkbox.indicator.size.lg` |
| **Radio** | `sm` | 16px circle / 8px dot | 32px (`space.32`) | 9999px (`theme.radius.full`) | `component.radio.indicator.size.sm` |
| **Radio** | `md` | 20px circle / 8px dot | 40px (`space.40`) | 9999px (`theme.radius.full`) | `component.radio.indicator.size.md` |
| **Radio** | `lg` | 24px circle / 12px dot| 48px (`space.48`) | 9999px (`theme.radius.full`) | `component.radio.indicator.size.lg` |
| **Switch** | `sm` | 32×16px / 12px thumb | 32px (`space.32`) | 9999px (`theme.radius.full`) | `component.switch.track.width.sm` |
| **Switch** | `md` | 40×20px / 16px thumb | 40px (`space.40`) | 9999px (`theme.radius.full`) | `component.switch.track.width.md` |
| **Switch** | `lg` | 48×24px / 20px thumb | 48px (`space.48`) | 9999px (`theme.radius.full`) | `component.switch.track.width.lg` |

---

## 9. Target Geometry
Visual indicator size is strictly separated from interactive target geometry:
- The entire label row (`.ds-selection`) is clickable and acts as the pointer hit target.
- Row min-height matches Button and Input scale rhythm: `sm` = 32px, `md` = 40px, `lg` = 48px.
- Exceeds the 24px minimum design reference across all sizes and satisfies the 44px preferred touch target standard at `lg`.

---

## 10. Checkbox Indeterminate & Form Reset Semantics
The `indeterminate?: boolean` prop maps directly to the native DOM property:
```typescript
inputElement.indeterminate = Boolean(indeterminate);
```
- **Not an HTML attribute**: `indeterminate` cannot be set via standard HTML attributes; it requires DOM synchronization via `useIsomorphicLayoutEffect`.
- **Ref Composition**: Internal ref synchronizes DOM property while transparently forwarding consumer ref (supporting both callback and object refs).
- **Activation Behavior**: When an indeterminate checkbox is activated by the user (click or Space), the browser natively clears DOM `indeterminate` to `false` and inverts `checked`:
  - If `defaultChecked=false`: activation sets `checked=true`, `indeterminate=false`.
  - If `defaultChecked=true`: activation sets `checked=false`, `indeterminate=false`.
- **Form Reset Behavior (`form.reset()`)**:
  - `checked` property is reset back to `defaultChecked` (false for Case A, true for Case B).
  - **The `indeterminate` DOM property is NOT altered by native `form.reset()`**. The W3C/WHATWG HTML specification form reset algorithm resets the *checkedness* of `<input>` elements, but does NOT reset the IDL `indeterminate` attribute. Thus, after a native reset following user activation, DOM `indeterminate` remains `false`.
- **Controlled Reconciliation**:
  - In controlled React usage, the consumer updates their parent state in `onChange`.
  - If parent state retains `indeterminate={true}`, React's next render re-executes `useIsomorphicLayoutEffect`, which re-synchronizes `inputElement.indeterminate = true`.
  - If parent state resolves to `indeterminate={false}`, the property remains `false`.
- **Form Submission**: An indeterminate checkbox submits according to its underlying `checked` state (`name=value` if checked, omitted if unchecked). Indeterminate is a visual and accessibility state (`checked="mixed"` in the AX tree), not a third form submission value.

---

## 11. Radio Grouping with Fieldset, Legend, and Name
In Phase 02D, radio groups are composed using native semantic HTML without a synthetic public `RadioGroup` component:
```html
<fieldset className="airdata-radio-group">
  <legend className="airdata-radio-group__legend">Phương thức nhận vé <span className="ds-selection__required-marker" aria-hidden="true">*</span></legend>
  <Radio name="ticket-delivery" value="email" label="Email" required defaultChecked />
  <Radio name="ticket-delivery" value="sms" label="Tin nhắn SMS" required />
  <Radio name="ticket-delivery" value="app" label="Ứng dụng Airdata" required />
</fieldset>
```
- **Required Contract**: `name` and `value` are **REQUIRED** in `RadioProps`. Nameless or valueless radios are prohibited at compile time.
- **Native Keyboard Navigation**: Arrow keys (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`) move selection natively between same-named radios without custom JavaScript roving tabindex.
- **Tab Key Behavior**: Pressing `Tab` focuses the currently checked radio (or first radio if none checked) and exits the group on the next `Tab`.

---

## 12. Switch Semantic Implementation
Switch is implemented as:
```html
<input type="checkbox" role="switch">
```
- Exposes `role="switch"` and checked on/off states to screen readers (NVDA, VoiceOver, JAWS).
- Preserves native Space-key activation without duplicate keydown listeners.
- Preserves standard form submission without synthetic hidden inputs.
- **Accessible Naming & State Separation**:
  - The Switch visible label (or accessible name) **must name the setting**, NOT duplicate its current checked state.
  - Do NOT append "On", "Off", "Bật", or "Tắt" to the accessible label.
  - Switch state is communicated semantically to assistive technologies through the switch checked state (`aria-checked` / native `checked`), while the accessible name remains stable across both on and off states.

---

## 13. Controlled and Uncontrolled Usage
All three components support standard React state patterns:
- **Uncontrolled**: `defaultChecked?: boolean`
- **Controlled**: `checked?: boolean` with `onChange: (e: React.ChangeEvent<HTMLInputElement>) => void`
- No proprietary `onCheckedChange` or `onToggle` props.

---

## 14. Native Form Behavior
- **Submission**: Checked controls include their `name=value` pair in `FormData`; unchecked/off controls are omitted.
- **Reset**: Placing controls inside `<form>` and triggering a form reset restores their `defaultChecked` values natively.

---

## 15. Required Behavior
- **Checkbox & Switch**:
  - Render native `required` attribute.
  - Do NOT add redundant `aria-required="true"`.
  - Render an `aria-hidden="true"` visual asterisk marker next to the visible label.
- **Radio**:
  - Native `required` constraint applies to the same-name radio group.
  - If no group option is selected upon form submission, `validity.valueMissing` is `true` across the group and native constraint validation blocks form submission.
  - Airdata authoring convention: `required` may be placed on all options sharing the group name or at least one option; repeating `required` across all options in the group is the recommended Airdata convention for consistency.
  - **The visual required marker belongs ONLY on the group legend/question**:
    ```html
    <fieldset>
      <legend>Phương thức nhận vé <span aria-hidden="true">*</span></legend>
      <Radio name="ticket-delivery" value="email" label="Email" required />
      <Radio name="ticket-delivery" value="sms" label="SMS" required />
    </fieldset>
    ```
  - Radio component visible label does **NOT** render an item-level asterisk (`SelectionShell required={false}`).

---

## 16. Disabled Behavior
- Renders native `disabled` attribute.
- Applies `cursor: not-allowed;` and semantic disabled tokens (`color.background.disabled`, `color.border.disabled`, `color.text.disabled`).
- Removed from keyboard tab order natively.

---

## 17. Invalid Behavior
- **Checkbox & Switch**:
  - Expose `invalid?: boolean` and `errorMessage?: React.ReactNode`.
  - Setting `invalid` or providing non-empty `errorMessage` sets `aria-invalid="true"` and applies error borders (`color.border.error`).
  - Error messages are associated via `aria-describedby` (`${controlId}-error`).
  - Focus ring is **NOT recolored red**; it remains standard Airdata green.
- **Radio**:
  - **Does NOT expose `invalid` or `errorMessage`**.
  - Validation belongs to the radio group / fieldset level, not individual radio items.
  - Individual radios do not own `aria-invalid` or error border tokens. Group-level validation error messages will be governed by future fieldset form composition.

---

## 18. Keyboard Behavior
- **Checkbox & Switch**:
  - `Tab`: Moves focus into and out of control.
  - `Space`: Toggles checked/unchecked and on/off.
- **Radio**:
  - `Tab`: Focuses selected radio in the group.
  - `ArrowUp` / `ArrowLeft`: Selects previous radio in group.
  - `ArrowDown` / `ArrowRight`: Selects next radio in group.
  - `Space`: Selects focused radio if not already selected.

---

## 19. Focus Behavior
Locked Airdata focus geometry applied to the styled visual indicator/track:
- `outline: 2px solid var(--ds-color-focus-ring);`
- `outline-offset: 2px;`
- Focus ring remains Airdata Green (`#16610E` / `var(--ds-color-focus-ring)`) even when invalid.

---

## 20. Forced Colors Behavior
Under `@media (forced-colors: active)`:
- Borders use `CanvasText` (or `Highlight` when checked).
- Marks and dots use `HighlightText` or `Highlight`.
- Focus ring uses `outline: 2px solid Highlight;`.
- Disabled controls use `GrayText`.

---

## 21. Reduced Motion
Under `@media (prefers-reduced-motion: reduce)`:
- Switch thumb translation and track background color transitions are set to `transition: none;`.
- State transitions remain instant and clearly perceivable.

---

## 22. Token Mapping
All component tokens alias existing Foundation tokens without adding raw values:
- `component.selection-shell.*`: Private shared layout and feedback tokens.
- `component.checkbox.*`: Checkbox dimensions, colors, and marks.
- `component.radio.*`: Radio circular indicators and dot styling.
- `component.switch.*`: Switch track, thumb, and travel dimensions.

---

## 23. React APIs

### CheckboxProps
```typescript
interface CheckboxProps {
  size?: 'sm' | 'md' | 'lg'; // default: 'md'
  label?: ValidLabelNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  indeterminate?: boolean;
  helperText?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  controlClassName?: string;
  // + Native HTMLInputElement attributes (excluding size, type, children, readOnly)
}
```

### RadioProps
```typescript
interface RadioProps {
  name: string; // REQUIRED
  value: string | number; // REQUIRED
  size?: 'sm' | 'md' | 'lg'; // default: 'md'
  label?: ValidLabelNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  helperText?: React.ReactNode;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  controlClassName?: string;
  // + Native HTMLInputElement attributes (excluding size, type, children, readOnly, name, value)
}
```

### SwitchProps
```typescript
interface SwitchProps {
  size?: 'sm' | 'md' | 'lg'; // default: 'md'
  label?: ValidLabelNode;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  helperText?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  controlClassName?: string;
  // + Native HTMLInputElement attributes (excluding size, type, children, readOnly, role)
}
```

---

## 24. Ref Forwarding
`Checkbox`, `Radio`, and `Switch` forward their ref to the underlying semantic `HTMLInputElement`.

---

## 25. Figma Mapping
In Figma, selection controls map to component variants:
- **Size**: `sm`, `md`, `lg`
- **State**: `unchecked` / `checked` / `indeterminate` (Checkbox), `unchecked` / `checked` (Radio), `off` / `on` (Switch)
- **Status**: `default`, `hover`, `focus`, `disabled`, `invalid`
- **Text**: `label`, `helperText`, `errorMessage`

---

## 26. Content Guidance
- **Checkbox**: State what selecting it enables (e.g., "Gửi thông báo qua email"). Avoid double negatives.
- **Radio**: State the option clearly (e.g., "Standard", "Priority"). The group question belongs in the `<legend>`.
- **Switch**: Name the setting or feature being enabled (e.g., "Tự động đồng bộ"). Avoid action phrases like "Bấm vào đây".

---

## 27. Anti-Patterns
Developers must NOT:
1. Use Switch when Checkbox form submission wording is appropriate.
2. Use Checkbox when options are mutually exclusive.
3. Render Radio without a shared `name` or without a `value`.
4. Re-implement custom Arrow-key navigation or roving tabindex for Radio.
5. Treat `indeterminate` as a submitted third form value.
6. Hide native inputs with `display: none` or `visibility: hidden`.
7. Recolor focus ring red on invalid state.
8. Nest links or interactive buttons inside the clickable `<label>`.
9. Truncate long option labels with ellipsis.
10. Attempt to use `readOnly` on Checkbox, Radio, or Switch.

---

## 28. QA Checklist
- [x] Native semantic roots (`<input type="checkbox">`, `<input type="radio">`, `<input type="checkbox" role="switch">`)
- [x] Indeterminate DOM synchronization with composed ref forwarding
- [x] Required `name` and `value` on Radio
- [x] Space key toggles Checkbox and Switch
- [x] Native Arrow key navigation between same-named Radios
- [x] Focus-visible geometry (2px solid, 2px offset, standard green ring)
- [x] Forced colors mode (`@media (forced-colors: active)`) verified
- [x] Reduced motion discipline (`@media (prefers-reduced-motion: reduce)`) verified
- [x] Zero raw hex codes in CSS
- [x] 100% token-driven architecture
- [x] Multi-line Vietnamese wrapping verified
- [x] Automated CSS 200% layout stress test: PASS
- [ ] Actual browser zoom 200%: PENDING HUMAN QA
- [x] Next.js 14 App Router real fixture build verified
- [x] All 12 test suites passing with zero errors

---

## 29. Deferred Future Group Components
Higher-level convenience wrappers (`RadioGroup`, `CheckboxGroup`, `SwitchGroup`) are deferred to future form-orchestration phases after fieldset and validation architectures are formalized.
