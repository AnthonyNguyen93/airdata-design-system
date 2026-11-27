# Airdata Design System — Select Component Specification

**Phase**: 02E — Select (Native Single-Select Primitive)  
**Status**: PROPOSED FOR REVIEW  
**Platforms**: Web (React 18.3+, Next.js 14+ compatible, TypeScript 5.6+, Tailwind CSS 3.x compatible)  
**Package**: `@airdata/design-system`  

---

## 1. Purpose

The **Select** component is the canonical native single-selection form primitive for enterprise data collection across Airdata products. It provides an accessible, form-compatible, and token-driven dropdown menu interface for choosing exactly one option from a discrete set of choices (airports, flight categories, runway configurations, account permissions, and airspace sectors).

It adheres strictly to the locked Phase 02A Component Architecture & Accessibility Contract, reuses the private internal `FieldShell` infrastructure from locked Phase 02C, aligns vertically with locked `Input` and `Button` sizing tiers (32px, 40px, 48px), and preserves platform-native OS popup interaction.

---

## 2. When to Use Select

- When users must choose **exactly one option** from a list of 5 to 15 discrete choices.
- When form real estate is constrained and showing all choices simultaneously would clutter the interface.
- When native mobile OS picker wheels or system sheets provide superior touch ergonomics.
- When standard native HTML form submission (`FormData`) and native browser form reset behavior are required.

---

## 3. Select vs. Radio

| Decision Factor | Use `Radio` | Use `Select` |
| :--- | :--- | :--- |
| **Number of Options** | 2 to 4 choices | 5 to 15 choices |
| **Comparison Needs** | High: users benefit from seeing all available options side-by-side | Low: options are standard, predictable, or well-known |
| **Visual Footprint** | Expanded: consumes vertical space for every option row | Compact: consumes only single-line control height (32px/40px/48px) |
| **Cognitive Load** | Instant scanning with a single glance | Requires activating the dropdown to inspect choices |

---

## 4. Select vs. Future Combobox / Autocomplete

| Feature | `Select` (Phase 02E — Current) | `Combobox` / `Autocomplete` (Future Phase) |
| :--- | :--- | :--- |
| **Semantic Root** | Native HTML `<select>` | `<input role="combobox">` + ARIA 1.2 popup listbox |
| **Child Elements** | Native `<option>` and `<optgroup>` | Custom virtualized option components |
| **Search / Filtering** | Native browser single-character typeahead only | In-field live typing filter, fuzzy matching, highlights |
| **Async Loading** | Not supported (options must exist in DOM) | Remote async pagination, search debounce, loading spinners |
| **Popup Customization** | OS / Browser owned (cannot be styled via tokens) | Fully styled custom popup surface, badges, icons, meta rows |
| **Dataset Size** | Small to moderate (< 50 options) | Large, dynamic, or unbounded datasets (100–10,000+ items) |

---

## 5. Native Semantic Architecture

Select preserves the real semantic root:
```html
<select id="airport-id" name="airport" class="ds-select__control ds-select__control--md">
  <option value="">Chọn sân bay...</option>
  <option value="HAN">Hà Nội (HAN)</option>
  <option value="SGN">TP. Hồ Chí Minh (SGN)</option>
</select>
```
- **Browser-Owned Popup**: Dropdown opening, closing, option list scrolling, and OS rendering remain browser-controlled.
- **No Synthesized Popover DOM**: Does not implement `open`, `defaultOpen`, `onOpenChange`, or floating `<div>` menus.
- **No Component Wrapper Ref Confusion**: `React.forwardRef<HTMLSelectElement>` forwards directly to the native `<select>` element.

---

## 6. Accessible Name Contract

Every Select must provide a valid computed accessible name to assistive technologies. Adheres strictly to the Phase 02A discriminated union:

```typescript
export type SelectAccessibleNameProps =
  | {
      /** Visible label rendered above select control, associated via htmlFor */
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

- **Compile-Time Guarantees**: Rejects `null`, `undefined`, `boolean` (`false`/`true`), missing labels, and conflicting combinations (`label` + `aria-label`).
- **Runtime Dev Guard**: Emits a `console.warn` in development when a visible `label` resolves to an empty string (`""`) or whitespace-only string (`"   "`).

---

## 7. Label Association

When a visible `label` is provided:
1. Associated via `<label htmlFor={controlId}>` to `<select id={controlId}>`.
2. Consumer-provided `id` is respected; otherwise, a stable React 18 `React.useId()` fallback is generated.
3. Clicking the visible label focuses the native select control across all browsers.

---

## 8. Empty-Option / Placeholder Pattern

Native `<select>` has no HTML `placeholder` attribute. Phase 02E explicitly provides **no dedicated public `placeholder` prop**. Instead, consumers compose the canonical native empty option:

```tsx
<Select label="Sân bay khởi hành" defaultValue="">
  <option value="">Chọn sân bay...</option>
  <option value="HAN">Nội Bài (HAN)</option>
  <option value="SGN">Tân Sơn Nhất (SGN)</option>
</Select>
```

### Tradeoffs of Empty Option Variants
- **Optional Select with Empty Option**: Allows users to select an option and later return to "no selection" or "all items" (ideal for filters).
- **Required Select with Empty Option**: Initial selected value is `""`. When submitted without changing, the browser natively detects `validity.valueMissing = true` and halts submission.
- **Disabled Empty Option (`<option value="" disabled>`)**: Prevents users from selecting the empty option again once a real value is chosen. Documented as a consumer pattern when "unselecting" is prohibited.

---

## 9. Required Semantics

- Applied via native `required` HTML attribute.
- Redundant `aria-required="true"` is strictly omitted.
- Visual asterisk (`*`) is rendered inside the `<label>` and marked with `aria-hidden="true"`.
- When `defaultValue=""` or `value=""` is combined with `required`, the browser natively validates `validity.valueMissing`.
- **Chromium Accessibility Tree Note**: Chromium exposes `<select>` with AX role `combobox`. In Chromium's DevTools Protocol accessibility tree representation, the `required` property is omitted from the AX properties array for native `<select>` (unlike `<input>`), while native form validation accurately exposes `invalid: "true"` when an empty required select violates `valueMissing`. Assistive technologies consume the native HTML `required` attribute from the DOM. Redundant `aria-required` is strictly omitted.

---

## 10. Invalid / Error Semantics

- **Single Source of Truth**:
  ```typescript
  const effectiveInvalid = Boolean(
    invalid || (typeof errorMessage === 'string' ? errorMessage.trim().length > 0 : Boolean(errorMessage))
  );
  ```
- **Strict `aria-invalid` Derivation**: Sets `aria-invalid="true"` when `effectiveInvalid` is true; `undefined` otherwise.
- **Visual Feedback**: Renders error border (`var(--ds-component-select-border-color-invalid)`) and associates error message text via `aria-describedby`.
- **No Universal `role="alert"`**: Prevents disruptive screen-reader announcements on initial page mount.

---

## 11. Helper Text & aria-describedby

Consumer-provided `aria-describedby` is safely merged with generated helper and error IDs without overriding:
```typescript
const describedByParts = [
  rest['aria-describedby'],
  helperText ? `${controlId}-helper` : undefined,
  effectiveInvalid && errorMessage ? `${controlId}-error` : undefined,
].filter(Boolean).join(' ');
```
Whitespace-separated tokens are deduplicated using `new Set()`.

---

## 12. Controlled Usage

```tsx
const [airport, setAirport] = React.useState('HAN');

<Select
  label="Sân bay"
  value={airport}
  onChange={(e) => setAirport(e.target.value)}
>
  <option value="HAN">Nội Bài (HAN)</option>
  <option value="SGN">Tân Sơn Nhất (SGN)</option>
</Select>
```
Preserves standard React single-select patterns. No proprietary `onValueChange` or `selectedValue`.

---

## 13. Uncontrolled Usage

```tsx
<Select label="Sân bay" defaultValue="SGN" name="departureAirport">
  <option value="HAN">Nội Bài (HAN)</option>
  <option value="SGN">Tân Sơn Nhất (SGN)</option>
</Select>
```
React initializes the native selection to `defaultValue`.

---

## 14. Form Serialization & FormData

Native `<select>` participates in browser form submission:
```typescript
const formData = new FormData(formElement);
formData.get('departureAirport'); // returns string "SGN"
```
No hidden inputs are synthesized.
- If an `<option>` element omits the `value` attribute (e.g. `<option>Không có value attribute</option>`), native HTML form serialization automatically resolves the serialized value to the option's text content (`"Không có value attribute"`).
- If no option is selected or empty option is chosen, serializes as `""`.
- Disabled selects are natively excluded from `FormData` output as per W3C HTML form submission standard.

---

## 15. Form Reset Behavior

When a containing `<form>` triggers `.reset()`:
- Uncontrolled Select natively returns to its initial `defaultValue`.
- Required empty Select returns to `validity.valueMissing = true`.
- Zero custom form state tracking code required.

---

## 16. Disabled State

- Applied via native HTML `disabled` attribute.
- Excluded from tab navigation order and form submission.
- Styled using semantic disabled tokens (`var(--ds-component-select-background-disabled)`, `var(--ds-component-select-border-color-disabled)`).
- Cursor uses `cursor: not-allowed`.
- Does NOT simulate disabled state using `pointer-events: none`.

---

## 17. Absence of Readonly

Native `<select>` has **no HTML `readOnly` attribute** in the W3C specification.
- Select explicitly forbids `readOnly?: never` in TypeScript.
- Does not simulate readonly via `aria-disabled`. If a product requires immutable display, render static text or a disabled control according to product design.

---

## 18. Single-Select Scope

Phase 02E strictly implements single-selection:
- `multiple?: never` forbids multi-select at compile time.
- Numeric native HTML `size` attribute is redefined to `SelectSize = 'sm' | 'md' | 'lg'`.
- `value` and `defaultValue` are typed as `string | number` (arrays strictly rejected).

---

## 19. Option & Optgroup Composition

Accepts native `<option>` and `<optgroup>` elements as children:
```tsx
<Select label="Đường bay">
  <optgroup label="Miền Bắc">
    <option value="HAN">Hà Nội (HAN)</option>
    <option value="HPH">Hải Phòng (HPH)</option>
  </optgroup>
  <optgroup label="Miền Nam">
    <option value="SGN">TP. Hồ Chí Minh (SGN)</option>
  </optgroup>
</Select>
```
No proprietary `options=[...]` configuration array prop. Preserves native accessibility and platform capabilities.

---

## 20. Disabled Options

Native `<option disabled>` and `<optgroup disabled>` remain fully supported:
```tsx
<option value="VDO" disabled>Vân Đồn (VDO) - Tạm đóng cửa</option>
```
Screen readers announce the disabled option state natively.

---

## 21. Keyboard Interaction

Select relies 100% on platform-native keyboard handling without intercepting keys:
- `Tab`: Moves focus into and out of the control.
- `ArrowDown` / `ArrowUp`: Advances selection or opens OS picker.
- `Home` / `End`: Selects first / last option.
- Character typing: Activates browser-native typeahead search.
- `Alt + ArrowDown` / `Enter` / `Space`: Opens popup picker on supported operating systems.

---

## 22. Closed-Control Visual Architecture

```
FieldShell (.ds-field)
└── select visual shell (.ds-select)
    ├── native <select className="ds-select__control ...">
    └── decorative chevron (<svg className="ds-select__chevron" aria-hidden="true" focusable="false">)
```
- Native `<select>` remains the interactive focus target and hit area.
- Decorative SVG chevron sits as a sibling inside the `.ds-select` container.
- Chevron is `pointer-events: none;`, ensuring clicks pass through directly to `<select>`.

---

## 23. Native Popup Styling Limitations

> [!NOTE]
> The appearance of the opened dropdown menu (options popup, mobile wheel, or system sheet) is strictly owned by the browser / operating system. Phase 02E component tokens govern the closed Select field container. Full popup styling will be introduced in future custom Combobox components.

---

## 24. Native Arrow vs. Custom Chevron Decision

- **Decision**: `appearance: none; -webkit-appearance: none; -moz-appearance: none;` on the closed control, paired with a token-driven inline SVG chevron sibling.
- **Rationale**: Browser default arrows vary widely in size, color, and positioning across Windows (gray block), macOS (blue rounded arrows), Android, and iOS. Custom chevron ensures cross-form aesthetic parity with Input and Button.
- **Forced Colors Resilience**: In `@media (forced-colors: active)`, the chevron uses `color: ButtonText` (or `GrayText` when disabled), ensuring it remains clearly visible in high-contrast mode.

---

## 25. Size Vocabulary & Geometry Alignment

| Tier | Min-Height | Font Size / Line Height | Padding Inline Start | Padding Inline End | Corner Radius |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **sm** | 32px (`space.32`) | 14px / 20px (`text.body.sm`) | 12px (`space.12`) | 32px (`space.32`) | 4px (`theme.radius.sm`) |
| **md** | 40px (`space.40`) | 16px / 24px (`text.body.md`) | 16px (`space.16`) | 40px (`space.40`) | 8px (`theme.radius.md`) |
| **lg** | 48px (`space.48`) | 16px / 24px (`text.body.md`) | 16px (`space.16`) | 48px (`space.48`) | 8px (`theme.radius.md`) |

Select aligns pixel-for-pixel with locked `Input` and `Button` sizing tiers across form rows.

---

## 26. Typography Mapping

- **Control Text (sm)**: `text.body.sm` ("Airdata UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif, 14px, line-height 20px, regular 400).
- **Control Text (md & lg)**: `text.body.md` ("Airdata UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif, 16px, line-height 24px, regular 400).
- **Label**: Reuses locked `FieldShell` label roles (`text.label.sm` for sm, `text.label.md` for md/lg).
- **Helper & Error Feedback**: Reuses locked `FieldShell` caption roles (`text.caption`).

---

## 27. Focus-Visible Contract

- **Geometry**: 2px solid `var(--ds-color-focus-ring)` (`#16610E`), 2px outline-offset, 0ms appearance.
- **Focus Ring Color**: Remains green across all states.
- **Focus + Invalid Coexistence**: Inner border displays red error color (`#E11D48`), while outer focus ring displays green focus color (`#16610E`). Never recolors focus ring red.

---

## 28. Forced Colors Mode (High Contrast)

Tested and verified with real Chromium DevTools Protocol emulation (`matchMedia('(forced-colors: active)').matches === true`):
- Control border: `ButtonBorder`
- Control background: `Field`
- Control text: `FieldText`
- Focus ring: `Highlight`
- Disabled state: `GrayText`
- Chevron stroke: `ButtonText` / `GrayText`

---

## 29. Reduced Motion

- Transitions on `border-color`, `background-color`, `color`, and `box-shadow` consume locked tokens `var(--ds-component-select-duration)` and `var(--ds-component-select-easing)`.
- Under `@media (prefers-reduced-motion: reduce)`, transitions are set to `none`.

---

## 30. Responsive Behavior & 375px Mobile

- Default width: `width: 100%`, matching `Input` and `Textarea`.
- Tested at 375px, 768px, and 1024px+:
  - `scrollWidth === clientWidth` (zero page-level horizontal overflow).
  - 0 protruding cards.
  - Long Vietnamese options truncate cleanly with ellipsis inside the closed select box without pushing past container boundaries or overlapping the chevron.

---

## 31. Contrast Measurements & Border Audit

| Element & Boundary | Foreground Token | Background / Surface | Contrast Ratio | WCAG 2.1 Threshold & Status |
| :--- | :--- | :--- | :--- | :--- |
| **Selected text on white** | `color.text.primary` (`#0F172A`) | `color.background.default` (`#FFFFFF`) | **17.85:1** | WCAG AAA (≥ 7:1) — **PASS** |
| **Selected text on subtle** | `color.text.primary` (`#0F172A`) | `color.background.subtle` (`#F1F5F9`) | **15.65:1** | WCAG AAA (≥ 7:1) — **PASS** |
| **Disabled text** | `color.text.disabled` (`#94A3B8`) | `color.background.disabled` (`#F1F5F9`) | **2.53:1** | Distinguishable; WCAG exempt — **PASS** |
| **Resting border on white (A1)** | `color.border.control` (`#64748B`) | `color.background.default` (`#FFFFFF`) | **4.76:1** | WCAG Non-text (≥ 3:1) — **PASS** |
| **Resting border on subtle (A1)** | `color.border.control` (`#64748B`) | `color.background.subtle` (`#F1F5F9`) | **4.34:1** | WCAG Non-text (≥ 3:1) — **PASS** |
| **Hover border on white (A1)** | `color.border.controlHover` (`#475569`) | `color.background.default` (`#FFFFFF`) | **7.58:1** | WCAG Non-text (≥ 3:1) — **PASS** |
| **Hover border on subtle (A1)** | `color.border.controlHover` (`#475569`) | `color.background.subtle` (`#F1F5F9`) | **6.92:1** | WCAG Non-text (≥ 3:1) — **PASS** |
| **Focus ring on white** | `color.focus.ring` (`#16610E`) | `color.background.default` (`#FFFFFF`) | **7.64:1** | WCAG Non-text (≥ 3:1) — **PASS** |
| **Error border on white** | `color.border.error` (`#E11D48`) | `color.background.default` (`#FFFFFF`) | **4.70:1** | WCAG Non-text (≥ 3:1) — **PASS** |

---

## 32. Component Token Inventory

All tokens reside under the `component.select.*` namespace in `src/tokens/components/select.json`:

```
component.select.background.default          → {color.background.default} (#FFFFFF)
component.select.background.disabled         → {color.background.disabled} (#F1F5F9)
component.select.text-color.default          → {color.text.primary} (#0F172A)
component.select.text-color.disabled         → {color.text.disabled} (#94A3B8)
component.select.border-color.default        → {color.border.control} (#64748B)
component.select.border-color.hover          → {color.border.controlHover} (#475569)
component.select.border-color.invalid        → {color.border.error} (#E11D48)
component.select.border-color.disabled       → {color.border.disabled} (#E2E8F0)
component.select.border-width                → {border.width.1} (1px)
component.select.min-height.sm               → {space.32} (32px / 2rem)
component.select.min-height.md               → {space.40} (40px / 2.5rem)
component.select.min-height.lg               → {space.48} (48px / 3rem)
component.select.padding-inline-start.sm     → {space.12} (12px / 0.75rem)
component.select.padding-inline-start.md     → {space.16} (16px / 1rem)
component.select.padding-inline-start.lg     → {space.16} (16px / 1rem)
component.select.padding-inline-end.sm       → {space.32} (32px / 2rem)
component.select.padding-inline-end.md       → {space.40} (40px / 2.5rem)
component.select.padding-inline-end.lg       → {space.48} (48px / 3rem)
component.select.padding-block.sm            → {space.4} (4px / 0.25rem)
component.select.padding-block.md            → {space.4} (4px / 0.25rem)
component.select.padding-block.lg            → {space.8} (8px / 0.5rem)
component.select.radius.sm                   → {theme.radius.sm} (4px)
component.select.radius.md                   → {theme.radius.md} (8px)
component.select.radius.lg                   → {theme.radius.md} (8px)
component.select.chevron.size.sm             → {space.16} (16px / 1rem)
component.select.chevron.size.md             → {space.16} (16px / 1rem)
component.select.chevron.size.lg             → {space.20} (20px / 1.25rem)
component.select.chevron.offset-inline-end.sm → {space.8} (8px / 0.5rem)
component.select.chevron.offset-inline-end.md → {space.12} (12px / 0.75rem)
component.select.chevron.offset-inline-end.lg → {space.12} (12px / 0.75rem)
component.select.chevron.text-color.default  → {color.text.secondary} (#475569)
component.select.chevron.text-color.disabled → {color.text.disabled} (#94A3B8)
component.select.duration                    → {motion.duration.fast} (100ms)
component.select.easing                      → {motion.easing.standard} (cubic-bezier(0.4, 0.0, 0.2, 1))
```

---

## 33. React API Specification

```typescript
export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectBaseProps
  extends Omit<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    'size' | 'multiple' | 'readOnly' | 'aria-invalid' | 'value' | 'defaultValue'
  > {
  size?: SelectSize;
  value?: string | number;
  defaultValue?: string | number;
  helperText?: React.ReactNode;
  errorMessage?: React.ReactNode;
  invalid?: boolean;
  className?: string;
  controlClassName?: string;
  children?: React.ReactNode;
  multiple?: never;
  readOnly?: never;
}

export type SelectProps = SelectBaseProps & SelectAccessibleNameProps;
```

---

## 34. Figma Component Architecture Mapping

- **Component**: `Select`
- **Variants**:
  - `Size`: `sm` (32px), `md` (40px), `lg` (48px)
  - `State`: `Default`, `Hover`, `Focus`, `Invalid`, `Disabled`
- **Component Properties**:
  - `Label`: Text
  - `Selected Value`: Text
  - `Helper / Error Text`: Text
  - `Required`: Boolean (controls `*` marker)
  - `Has Error`: Boolean
- **Scope Boundary**: Figma component represents the **closed field control**. The native OS dropdown list is not modeled as a massive variant permutation.

---

## 35. Content & UX Guidance

- **Field Labels**: Always provide concise, clear noun phrases: `"Sân bay khởi hành"`, `"Hạng dịch vụ"`, `"Loại tàu bay"`.
- **Empty Option Label**: Use an instructive prompt: `"Chọn sân bay..."` or `"Tất cả trạng thái"` for filters.
- **Never Rely on Empty Option as a Label**: An empty option does not replace a visible field `<label>`.

---

## 36. Anti-Patterns

Developers must NOT:
- Use Select for 2 to 4 choices where `Radio` would provide faster cognitive scanning.
- Pass `multiple` or attempt to build a multi-select primitive with this component.
- Pass `readOnly` to Select (use a disabled control or plain text block).
- Provide both `label` and `aria-label` simultaneously.
- Set `<option selected>` in React (use `value` or `defaultValue` on `<Select>`).
- Add a custom popover or simulate dropdown menus over this primitive.
- Intercept arrow keys or prevent native keyboard event propagation.
- Add nested clear buttons (X) or loading spinners.

---

## 37. QA Verification Checklist

- [x] Native `<select>` semantic root verified.
- [x] ForwardRef points directly to `HTMLSelectElement`.
- [x] Multiple selection forbidden at TypeScript level.
- [x] Numeric `size` forbidden at TypeScript level.
- [x] Readonly forbidden at TypeScript level.
- [x] Mutually exclusive accessible-name discriminated union verified.
- [x] Stable `htmlFor` and `id` association verified.
- [x] Merged and deduplicated `aria-describedby` verified.
- [x] Single source of truth `effectiveInvalid` drives `aria-invalid="true"`.
- [x] Native `required` and `validity.valueMissing` verified.
- [x] Native `disabled` verified without pointer-events simulation.
- [x] 32px (sm), 40px (md), and 48px (lg) computed heights verified.
- [x] Exact vertical alignment with Button and Input verified.
- [x] 100% token-driven: zero raw hex, zero `transition: all`.
- [x] Locked green focus ring (2px solid, 2px offset) verified.
- [x] Forced colors mode (`matchMedia('(forced-colors: active)').matches === true`) verified.
- [x] Responsive layout at 375px verified with zero horizontal overflow.
- [x] Next.js 14 App Router Server Component rendering verified.

---

## 38. Deferred Work

The following items belong to future roadmap phases:
- **Combobox / Autocomplete**: Custom popup surface, live text filtering, fuzzy search, remote async data fetching, and loading states.
- **MultiSelect**: Multi-tag pill rendering, chip dismissal, and checkbox selection menus.
- **Form Group / Fieldset Primitives**: Multi-field layout managers.
