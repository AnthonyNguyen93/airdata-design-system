# Airdata Design System — Combobox / Autocomplete Component Specification

**Phase**: 02F — Combobox / Autocomplete (Custom Popup Single-Select)  
**Status**: PROPOSED FOR REVIEW  
**Platforms**: Web (React 18.3+, Next.js 14+ App Router compatible, TypeScript 5.6+)  
**Package**: `@airdata/design-system`  

---

## 1. Purpose

The **Combobox** component is the canonical single-selection autocomplete form control for enterprise search and selection workflows across Airdata products. It combines a real, visible, editable text `<input role="combobox">` with a design-token-styled popup listbox (`<div role="listbox">`), offering instant localized substring filtering, keyboard navigation, and form-native serialization.

Combobox conforms strictly to the approved Phase 02A Component Architecture & Accessibility Contract, reuses the private internal `FieldShell` layout infrastructure, matches the geometry tiers of `Input`, `Select`, and `Button` (32px, 40px, 48px), and relies on zero external runtime libraries (no Downshift, Floating UI, or Radix).

---

## 2. When to Use Select vs. Combobox

| Dimension | `Select` (Phase 02E) | `Combobox` (Phase 02F) |
| :--- | :--- | :--- |
| **Option Volume** | 5 to 15 discrete, well-known options | 15 to 1,000+ options requiring live filtering |
| **Interaction Model** | Click to open native OS wheel/popup | Type to filter instantly or open custom token-styled listbox |
| **Search/Filter** | Single-character browser typeahead | Full NFC Vietnamese substring match |
| **Markup Root** | Native HTML `<select>` | Native HTML `<input role="combobox">` + popup `<div role="listbox">` |
| **Styling Capabilities** | Constrained to OS popup rendering | Fully token-styled popup, active inset rings, selected checkmarks |
| **Use Cases** | Currency selection, ticket classes, sorting filters | Airport lookup, pilot credentials, aircraft tail numbers |

---

## 3. Public API Contract

Combobox is exported as a standalone leaf component (`'use client'`). Package entrypoint remains neutral.

```typescript
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type ComboboxSize = 'sm' | 'md' | 'lg';

export interface ComboboxBaseProps {
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
  size?: ComboboxSize;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  requiredMessage?: string;
  invalid?: boolean;
  helperText?: React.ReactNode;
  errorMessage?: React.ReactNode;
  emptyText?: React.ReactNode;
  'aria-describedby'?: string;
  className?: string;
  controlClassName?: string;
  popupClassName?: string;
  id?: string;

  // Statically rejected anti-patterns
  multiple?: never;
  readOnly?: never;
  onChange?: never;
}

export type ComboboxProps = ComboboxBaseProps & ComboboxAccessibleNameProps;
```

### Accessible Name Contract
Mutually exclusive at compile time via TypeScript discriminated union:
1. `label`: Visible text/node rendered above control, associated via `htmlFor`.
2. `'aria-label'`: Assistive technology announcement when visual label is provided externally.
3. `'aria-labelledby'`: References external element ID.

---

## 4. Authoritative Selection Model (Controlled vs. Uncontrolled)

Combobox maintains exactly one authoritative selection source:
```typescript
const selectedValue = isControlled ? props.value : internalSelectedValue;
```

### Controlled Mode (`'value' in props`)
- Component NEVER mutates internal selection state or provides optimistic selection rendering.
- When an option is clicked or committed via Enter: `onValueChange(newOption.value)` is invoked.
- `displayedText`, `aria-selected`, and hidden input value remain synchronized with `props.value` until the consumer updates `props.value`.
- If user blurs or presses Escape while editing: active uncommitted query text is abandoned and authoritative label from `props.value` is restored.

### Uncontrolled Mode (`props.value === undefined`)
- Component owns `internalSelectedValue`.
- `defaultValue` resolves strictly once at initial component mount.
- Selecting an option immediately updates `internalSelectedValue`, updates `displayedText`, closes popup, and fires `onValueChange(newOption.value)`.

---

## 5. Query, Display, and Selection Distinction (The Editing Dirty Model)

Combobox strictly decouples textual typing from committed form value:

1. **`selectedValue`**: Authoritative committed option value (or `undefined`).
2. **`displayedText`**: Exact string visible inside the editable `<input>`.
3. **`transientQuery`**: Text typed during active filtering.
4. **`editingDirty`**: Boolean flag indicating user is actively editing.

| State | `editingDirty` | `transientQuery` | Visible Display | `serializableValue` |
| :--- | :--- | :--- | :--- | :--- |
| **Resting Committed** | `false` | `""` | Selected option label | `selectedOption.value` |
| **Opened Without Typing** | `false` | `""` | Selected option label | `selectedOption.value` |
| **Actively Typing** | `true` | User query | User query | `""` (Suppressed) |
| **Escape / Abandonment** | `false` | `""` | Restored selected option label | `selectedOption.value` |

> **Critical Rule**: While `editingDirty === true`, the hidden form value is suppressed to `""`. Uncommitted arbitrary user text is NEVER submitted as a valid option value.

---

## 6. Controlled Clear Pending State

When a controlled Combobox input is backspaced to empty:
- `onValueChange(undefined)` is fired.
- Visible text temporarily remains empty.
- `editingDirty` remains `true` and serialized value remains `""`.
- If parent accepts and updates `props.value` to `undefined`, Combobox transitions to clean unselected state.
- If parent rejects update and user blurs or hits Escape, displayed text restores the existing `props.value` label.

---

## 7. Constraint Validation & Localization via `requiredMessage`

Visible editable `<input>` directly owns browser constraint validation:
```typescript
input.setCustomValidity(hasValidSelection ? '' : (requiredMessage ?? 'Please select an option.'));
```
- **Definition of Required**: A valid, enabled, committed option exists AND `editingDirty === false`.
- **Hidden Input**: Strictly omits `required` (hidden inputs do not support native validation).
- **Localized Messages**: Core defaults to neutral English `'Please select an option.'` without hardcoding Vietnamese in core source. Consumers pass localized text via `requiredMessage="Vui lòng chọn một mục trong danh sách."`.
- **`effectiveInvalid`**: Combobox tracks `nativeValidationInvalid` (triggered on native `invalid` event). Form submit triggers native bubble without showing red error borders prematurely on initial page mount.

---

## 8. Hidden Form Serialization

When `name` is supplied, Combobox renders a dedicated native `<input type="hidden">`:
```html
<input
  type="hidden"
  name={name}
  value={serializableValue}
  disabled={disabled}
  tabIndex={-1}
  aria-hidden="true"
/>
```
- `serializableValue` is non-empty ONLY when a valid enabled option is committed and `editingDirty === false`.
- When Combobox is disabled, hidden input is also disabled.

---

## 9. Form Reset Behavior

Combobox registers an event listener on `input.form` for native `reset` events:
- **Uncontrolled**: Restores `initialResolvedDefault`, resets displayed label, clears popup, and clears active descendant.
- **Controlled**: Re-synchronizes display to current `props.value` without firing `onValueChange`.
- Both modes reset `editingDirty = false`, `transientQuery = ''`, and `nativeValidationInvalid = false`.

---

## 10. Dynamic Options & Invalidation Guards

- **Controlled**: If `props.value` becomes missing from `options` or becomes `disabled`:
  - `props.value` is untouched.
  - Display is cleared when resting, `serializableValue = ''`.
  - Development emits a warning once per unmatched value.
  - Does NOT fire `onValueChange`.
- **Uncontrolled**: If selected option disappears or becomes disabled:
  - Component clears internal selection and display.
  - Fires `onValueChange(undefined)` exactly once.

---

## 11. Option Deduplication & Stable Collision-Free IDs

- **Deduplication**: Options are de-duplicated by `option.value` BEFORE rendering, filtering, navigation, or ID assignment. First occurrence wins; duplicate keys log development warnings and do not enter the DOM.
- **Collision-Free IDs**: Option IDs use an instance-local persistent `useRef(Map<string, string>)` paired with a monotonic counter:
  ```typescript
  const optId = `${controlId}-opt-${token}`;
  ```
  Zero FNV/MD5 hash collision risk, stable across filtering, reordering, and re-renders.

---

## 12. Vietnamese Unicode NFC Filtering

Filtering utilizes native Unicode normalization and Vietnamese collation:
```typescript
const normQuery = query.normalize('NFC').trim().toLocaleLowerCase('vi-VN');
const matches = option.label.normalize('NFC').trim().toLocaleLowerCase('vi-VN').includes(normQuery);
```
- Preserves original de-duplicated option order.
- Zero external search dependencies.

---

## 13. Keyboard Interaction Contract

The visible `<input>` retains native text-editing behavior (Home, End, Left, Right, Backspace, Delete).

| Key | Popup Closed | Popup Open |
| :--- | :--- | :--- |
| **ArrowDown** | Opens popup, activates first enabled option | Navigates to next enabled option (skips disabled) |
| **ArrowUp** | Opens popup, activates last enabled option | Navigates to previous enabled option (skips disabled) |
| **Enter** | Submits form natively | Commits active option, closes popup, prevents default submit (`preventDefault()`), preserves event bubbling (zero `stopPropagation()`) |
| **Escape** | No-op | Closes popup, abandons query, restores selected label |
| **Tab** | Moves focus to next focusable control | Closes popup, restores selected label, focus moves normally |

---

## 14. ARIA 1.2 Attributes & Meaningful Error Handling

- **`<input>`**: `role="combobox"`, `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-expanded="true|false"`, `aria-controls={isOpen ? listboxId : undefined}`, `aria-activedescendant={isOpen ? activeId : undefined}`.
- **`<div role="listbox">`**: Kept mounted even when 0 matches exist to maintain valid `aria-controls` target.
- **`<div role="option">`**: `aria-selected="true|false"`, `aria-disabled="true"`.
- **Empty Message**: `<div class="ds-combobox__empty" role="status" aria-live="polite">` rendered as sibling to listbox.
- **Meaningful Error Contract**:
  - `isMeaningfulError = typeof errorMessage === 'string' ? errorMessage.trim().length > 0 : Boolean(errorMessage)`
  - `effectiveInvalid = Boolean(invalid || isMeaningfulError || nativeValidationInvalid)`
  - Whitespace-only `errorMessage` does NOT set `aria-invalid`, does NOT render invalid border, does NOT append error ID to `aria-describedby`, and does NOT render an empty `<p class="ds-field__error">`.

---

## 15. Viewport-Aware Placement & No-Portal Boundary

- Popup uses `position: absolute` relative to `.ds-combobox` wrapper.
- Reads token design constants from computed style without magic numbers:
  - `--ds-component-combobox-popup-offset`: `0.25rem` (4px)
  - `--ds-component-combobox-popup-viewport-padding`: `0.5rem` (8px)
  - `--ds-component-combobox-popup-max-height`: `16rem` (256px)
- **Popup Elevation Token Chain**:
  `component.combobox.popup.shadow` (`{theme.elevation.medium}`) → `--ds-theme-elevation-medium` (`var(--ds-primitive-shadow-2)`) → `0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)`
- **Flipping**: When space below is insufficient and space above is larger, flips above (`placement="top"`).
- **Known No-Portal Limitation**: Ancestor containers with `overflow: hidden`, `scroll`, `auto`, or `clip` will clip the popup. If placed inside modal bodies or table cells with overflow clipping, ensure the parent has adequate vertical padding or overflow tolerance.

---

## 16. Forced Colors Mode (High Contrast)

Implements system color semantics under `@media (forced-colors: active)`:
- Control: `border-color: ButtonBorder; background-color: Field; color: FieldText;`
- Focus: `outline: 2px solid Highlight; outline-offset: 2px;`
- Active Option: `background-color: Highlight; color: HighlightText;`
- Selected Option: `color: Highlight; font-weight: bold;`
- Checkmark: `color: currentColor;`
- Disabled: `color: GrayText;`

---

## 17. Responsive Behavior

- Width adapts to `100%` of container width.
- On small screens (375px), `padding-inline-end` reserves adequate space ensuring long text never collides with the decorative chevron.
- Popup width strictly matches control width.

---

## 18. Anti-Patterns to Avoid

- **Do NOT pass `multiple`**: Combobox is strictly a single-select control.
- **Do NOT pass `readOnly`**: An uneditable combobox should use `Select`.
- **Do NOT pass native `onChange`**: Use `onValueChange(val => ...)` for selection events.
- **Do NOT wrap in `<form>` and expect uncommitted typed text to serialize**: Form submission serializes valid option values only.
- **Do NOT use `button aria-hidden="true"` for toggle**: Combobox uses non-interactive `span aria-hidden="true"` with pointer focus retention.

---

## 19. Quality Assurance & Remaining Human QA

### Automated Verification (COMPLETED)
- **Automated CSS 200% layout stress test**: COMPLETED (`qa/combobox-preview-zoom200.html`, zero horizontal scrollbar, zero clipped feedback).
- **Automated Contrast Regression**: COMPLETED (Default border 4.76:1 / 4.34:1, Hover border 7.58:1 / 6.92:1 on `color.background.default` and `color.background.subtle`).
- **Automated Token Preflight**: COMPLETED (`popup.offset`, `popup.viewport-padding`, `popup.max-height`, `popup.shadow` verified).
- **Automated TypeScript Contract**: COMPLETED (`options: readonly ComboboxOption[]` verified with `as const` arrays).
- **Automated Next.js 14 Build**: COMPLETED (Zero production compiler diagnostics).

### Remaining Human QA (PENDING)
The following checklist items require human/device verification and must NOT be performed automatically:
- **Actual browser zoom 200%**: Review interactive reflow, option tapping, and popup rendering in an actual browser at 200% zoom.
- **Physical keyboard interaction in a real browser**: Test manual Tab focus entry, Arrow navigation, Enter commit, and Escape popup dismissal with a physical keyboard.
- **NVDA / VoiceOver announcement review**: Verify screen reader announcements for popup state, option count, active descendant label changes, and error messages.
- **iOS Safari / Android Chrome virtual keyboard behavior**: Confirm virtual keyboard appearance/dismissal does not obscure active options or cause viewport jump.
- **No-Portal clipping review in real application containers**: Verify popup behavior inside overflow-scroll side panels, modals, and data grids.
- **Cross-browser visual/interaction smoke check**: Manual verification across Google Chrome, Mozilla Firefox, Apple Safari, and Microsoft Edge.
