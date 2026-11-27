# Airdata Design System — Button & IconButton Component Specification

**Phase**: 02B — Button & IconButton  
**Status**: PROPOSED FOR REVIEW  
**Platforms**: Web (React 18+, Next.js 14+ compatible, TypeScript, Tailwind CSS 3.x compatible)  
**Package**: `@airdata/design-system`  

---

## 1. Purpose & Overview

The **Button** and **IconButton** components are the fundamental action primitives of the Airdata multi-product Design System. They trigger immediate application actions, dispatch commands, submit form records, and open dialogs or drawers.

- **Button**: Displays an accessible action with an explicit visual text label, optional leading/trailing icons, and a layout-preserving loading indicator.
- **IconButton**: A compact, perfectly square action control for scenarios where space is constrained or standard icons communicate action intent universally (e.g., utility toolbars, table row actions, dismiss buttons). It strictly enforces accessible naming via `aria-label`, `aria-labelledby`, or visually hidden child text.

Both components render a native HTML `<button>` by default, implement the locked shared default `2px solid` / `2px offset` focus-visible geometry, strictly consume Design System Tokens (zero raw hex or magic numbers), and comply with the Phase 02A Accessibility Contract.

---

## 2. When to Use & When Not to Use

### When to Use
- **Button**:
  - Primary, secondary, or auxiliary actions in forms, modals, tables, and page headers.
  - Submitting or resetting form workflows (`type="submit"` / `type="reset"`).
  - High-risk destructive actions requiring deliberate user confirmation (delete, terminate, purge).
- **IconButton**:
  - Dense toolbars, editor chrome, or table cell action bars with established iconography (e.g., search, filter, refresh, overflow menu).
  - Modal or alert dismiss/close triggers (`X` icon).
  - When accompanied by an explicit accessible name.

### When NOT to Use
- **Do NOT use Button for Navigation**: If an action navigates the user to a new URL, view, or external document, use a future `Link` or anchor (`<a>`) pattern. Button represents an action, not a hyperlink.
- **Do NOT use IconButton when text is ambiguous**: If an icon's meaning cannot be immediately understood by enterprise users without a label, use a full `Button` with text.
- **Do NOT use Button as a toggle**: Do not use `Button` for persistent selected/unselected states (e.g., view switcher, filter pill). Those are `ToggleButton` / `SegmentedControl` patterns deferred to future phases.
- **Do NOT use IconButton without an accessible name**: Never render an `IconButton` without `aria-label`, `aria-labelledby`, or screen-reader text.

---

## 3. Component Anatomy

### Button Content Anatomy
```
[ <button class="ds-button ds-button--{variant} ds-button--{size}"> ]
  └── [ <span class="ds-button__content"> ]
        ├── [ leadingIcon? (wrapped in <span aria-hidden="true">) ]
        ├── [ <span class="ds-button__label">{children}</span> ]
        └── [ trailingIcon? (wrapped in <span aria-hidden="true">) ]
  └── [ loadingIndicator? (aria-hidden="true", absolute centered) ]
```

### IconButton Content Anatomy
```
[ <button class="ds-button ds-icon-button ds-button--{variant} ds-button--{size}"> ]
  └── [ <span class="ds-button__content"> ]
        ├── [ icon (wrapped in <span aria-hidden="true">) ]
        └── [ <span class="ds-sr-only">{children}</span>? ]
  └── [ loadingIndicator? (aria-hidden="true", absolute centered) ]
```

---

## 4. Variant System & Usage Guidance

The Airdata Design System intentionally defines the smallest useful set of 5 hierarchy variants. Each variant corresponds to a distinct action hierarchy and maps to locked semantic color tokens:

| Variant | Visual Treatment | Intended Role & Hierarchy | Rules of Engagement |
| :--- | :--- | :--- | :--- |
| **`primary`** | Solid Brand Green fill (`#16610E`), White text | High-emphasis call to action. Dominant action on the screen. | **Prefer one primary action per action group or decision region.** Multiple primary actions require a clear product-level justification. |
| **`secondary`** | Neutral subtle fill (`#F1F5F9`), Neutral 300 border, Neutral 800 text | Standard neutral baseline. Supporting actions. | Default variant. Multiple secondary buttons can coexist harmoniously (e.g., "Cancel", "Save Draft"). |
| **`subtle`** | Tinted neutral fill (`#F1F5F9`), Transparent border, Neutral 900 text | Low-emphasis action with soft container presence. | Useful for secondary options in cards or toolbars where a border is visually noisy. |
| **`ghost`** | Transparent fill, Transparent border, Neutral 700 text | Flat, minimalist utility action. Blends with background. | Default for `IconButton`. Used for inline table actions, utility bars, and modal close buttons. |
| **`danger`** | Solid Rose 600 fill (`#E11D48`), White text | Irreversible, destructive actions (delete, revoke, terminate). | Use sparingly. Do NOT use danger for routine cancellations ("Cancel" is `secondary`). |

---

## 5. Size Model & Geometry

Button geometry uses the locked shared size vocabulary (`sm`, `md`, `lg`) and is engineered for enterprise desktop density, touch target strategy, and Vietnamese diacritical headroom:

| Size | Visual Height | Horizontal Padding | Slot Gap | Icon Size | Typography Role | Minimum Touch Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`sm`** | `32px` (`2rem` / `space.32`) | `12px` (`space.12`) | `8px` (`space.8`) | `16px` (`space.16`) | `text.label.sm` (12px / Medium) | Exceeds 24px design reference |
| **`md`** | `40px` (`2.5rem` / `space.40`) | `16px` (`space.16`) | `8px` (`space.8`) | `16px` (`space.16`) | `text.label.md` (14px / Medium) | Standard desktop baseline |
| **`lg`** | `48px` (`3rem` / `space.48`) | `24px` (`space.24`) | `12px` (`space.12`) | `20px` (`space.20`) | `text.label.lg` (16px / Medium) | Exceeds 44px touch target |

### Geometry Rationale
- **32px (`sm`)**: Standard enterprise table and data grid action density. Fully accommodates Airdata UI font metrics with Vietnamese tone marks without clipping or vertical overflow.
- **40px (`md`)**: Default form and general interface baseline. Aligns with standard 40px inputs for balanced form row composition.
- **48px (`lg`)**: Prominent touch-friendly target for mobile viewports, sign-in screens, and kiosk interfaces. Meets and exceeds the preferred 44px touch target standard.

---

## 6. IconButton Size Model & Geometry

`IconButton` uses the exact same size vocabulary (`sm`, `md`, `lg`) and enforces a strict 1:1 aspect ratio:

| Size | Square Dimensions | Icon Bounding Box | Border Radius | Default Variant |
| :--- | :--- | :--- | :--- | :--- |
| **`sm`** | `32px × 32px` | `16px × 16px` | `8px` (`theme.radius.md`) | `ghost` |
| **`md`** | `40px × 40px` | `20px × 20px` | `8px` (`theme.radius.md`) | `ghost` |
| **`lg`** | `48px × 48px` | `24px × 24px` | `12px` (`theme.radius.lg`) | `ghost` |

---

## 7. Interactive States Model

Button adheres strictly to the 6 orthogonal state axes defined in Phase 02A:

| State | Visual Behavior | Interaction & Semantic Behavior |
| :--- | :--- | :--- |
| **Default** | Resting background, border, and text tokens per variant. | Focusable, clickable, native button. |
| **Hover** | Deepened shade step per semantic action tokens (`:hover:not(:disabled):not(.ds-button--loading)`). | Pre-activation visual affordance. |
| **Active** | Physical transient press fill (`:active`). Not a persistent state. | Mousedown/press actuation feedback. |
| **Focus-Visible** | Locked `2px solid` focus ring, `2px outline-offset`, `0ms` instant appearance. | Keyboard navigation only (`:focus-visible`). Suppressed on pointer click. |
| **Disabled** | Muted background (`color.action.disabled.bg`), Neutral 400 text, Neutral 200 border. | Native `disabled` attribute. Not focusable. Suppresses all clicks, hover, and active states. |
| **Loading** | Content hidden visually (`visibility: hidden`), dimensions preserved, inline spinner rendered. | Activity state. `aria-busy="true"`, `cursor: wait`. Suppresses click activation. Preserves keyboard focus; does NOT apply native `disabled` unless explicitly disabled. |

---

## 8. Loading Behavior & Implementation (Loading != Disabled)

1. **Orthogonal to Variant and Size**: Loading applies to any variant (`primary`, `secondary`, `danger`) and any size (`sm`, `md`, `lg`) without shifting geometry.
2. **Dimension Preservation**: Content is hidden using `visibility: hidden` (NOT `display: none`). The container preserves the exact label width and icon spacing, eliminating layout shift (CLS: 0).
3. **Spinner Indicator**: An inline SVG spinner is rendered at absolute center using `currentColor`. It respects `@media (prefers-reduced-motion: reduce)` by removing rotation animation and maintaining a steady 70% opacity.
4. **Distinct Activity State**: Loading represents an ongoing process (Activity axis), distinct from component unavailability (Availability axis). Therefore, `loading={true}` does NOT automatically adopt disabled styling or apply native `disabled`. Keyboard focus is preserved where practical.
5. **Activation Suppression**: While loading, the component guards click execution (`e.preventDefault(); e.stopPropagation();` in `handleClick`). Note that while this component-level guard prevents duplicate activations from the button itself, it does not falsely claim to prevent all possible form-level duplicate submissions caused elsewhere in an application (e.g. external scripts or duplicate keystrokes).
6. **Accessible Naming**: The label text remains in the DOM inside `ds-button__label`, ensuring assistive technologies can still access the button's accessible name. `aria-busy="true"` conveys the ongoing async state.

### DOM Semantics Matrix
| State Condition | Root HTML Attributes | Rendered CSS Classes | Focusable | Accessible Semantics |
| :--- | :--- | :--- | :--- | :--- |
| **Default** | `<button type="button">` | `.ds-button .ds-button--{variant} .ds-button--{size}` | Yes | Standard interactive button |
| **Disabled** | `<button type="button" disabled>` | `.ds-button .ds-button--{variant} .ds-button--{size}` | No | Native disabled semantics |
| **Loading** | `<button type="button" aria-busy="true">` | `.ds-button .ds-button--loading ...` | Yes | Activity state, aria-busy |
| **Disabled + Loading** | `<button type="button" disabled aria-busy="true">` | `.ds-button .ds-button--loading ...` | No | Native disabled + aria-busy |

---

## 9. Disabled Semantics & Pointer Policy

- **Default Preference**: Button and IconButton use native HTML `disabled` (`<button disabled>`).
- **Interaction Prevention**: Native `disabled` automatically suppresses browser clicks, Enter/Space key actuation, and removes the button from the tab sequence.
- **No `pointer-events: none`**: The design system does NOT use `pointer-events: none` to enforce disabled behavior. Native HTML `<button disabled>` already prevents activation. Avoiding `pointer-events: none` ensures cursor feedback (`cursor: not-allowed`), tooltip triggers, pointer explanations, and event inspection remain functional.
- **Cursor Decision**: `cursor: not-allowed` is provided strictly as supplementary visual feedback on hover. It does not provide semantic enforcement.
- **Why NOT `aria-disabled` by default?**: Exposing `aria-disabled="true"` requires complex synthetic event blocking, manual focus interception, and manual form submission suppression that standard native buttons solve natively without risk. Per Phase 02A Contract, `aria-disabled` is not exposed as a casual prop.

---

## 10. Focus-Visible & Surface Coexistence

- **Focus Geometry (LOCKED)**: `outline: 2px solid var(--ds-color-focus-ring); outline-offset: 2px;`.
- **Surface-Exposing Offset**: The `2px` offset does not have an independent color; it reveals the underlying surface background, guaranteeing crisp visual edge contrast.
- **0ms Appearance**: Focus rings appear instantaneously (`0ms`). Never animate the focus ring.
- **Inverse Focus Ring**: When rendered on brand or dark surfaces (e.g., `[data-surface="brand"]`), `outline-color` resolves to `var(--ds-color-focus-ring-inverse)` (White `#FFFFFF`), measured 7.64:1 against adjacent brand surface; exceeds the applicable 3:1 non-text/focus indicator contrast target where relevant.
- **Focus + Danger Coexistence**: Danger buttons maintain their red visual fill while displaying the standard focus ring (`--ds-color-focus-ring` or inverse). The focus ring is never recolored red, preserving the clear distinction between keyboard focus and validation/hazard meaning.

---

## 11. Accessibility Contract Verification

- **Native `<button>`**: Renders `<button type="button">` by default. Div/span pseudo-buttons are prohibited.
- **Accessible Name (Button)**: Visible text `{children}` provides programmatic accessible name.
- **Accessible Name (IconButton)**: Enforced through TypeScript discriminated union requiring either:
  - `aria-label="Action Name"`
  - `aria-labelledby="existing-element-id"`
  (Children is not overloaded as an implicit label; decorative icon is wrapped in `<span aria-hidden="true">`).
- **Icon Wrapping**: Decorative icons (leadingIcon, trailingIcon, icon) are wrapped in `<span aria-hidden="true">` containers. Arbitrary `ReactNode` (SVG, React component, Fragment, Lucide icon) is accepted safely without `cloneElement` mutation.
- **Keyboard Actuation**: Native browser Enter and Space key actuation operates seamlessly.
- **Text & Focus Contrast**:
  - Primary text on green: 7.64:1 (exceeds normal text contrast threshold)
  - Secondary text on subtle: 7.58:1 (exceeds normal text contrast threshold)
  - Danger text on red: 4.70:1 (exceeds normal text contrast threshold)
  - Focus indicator: Measured 7.64:1 against adjacent brand surface; exceeds the applicable 3:1 non-text/focus indicator contrast target where relevant.
- **Reduced Motion**: Under `@media (prefers-reduced-motion: reduce)`, transitions are removed (`transition: none`) and spinner rotation stops (`animation: none`).
- **200% Text Zoom**: Button scales smoothly without text clipping or icon collision.

---

## 12. Content Stress & Internationalization (Vietnamese)

- **Vietnamese Diacritics**: Button height strategy (`32px` / `40px` / `48px`) provides ample line-height clearance (`1.25`) for Vietnamese tone marks and combined accents (`Ă, Â, Ê, Ô, Ơ, Ư, Đ, ệ, ố, ữ, ợ, ẩ`).
- **Wrapping Policy**:
  - Standard Button: `white-space: nowrap;` prevents unwanted single-word line breaks in content-driven inline buttons.
  - Full-Width Button (`.ds-button--full-width`): Sets `white-space: normal; overflow-wrap: break-word;` so multi-word labels wrap smoothly when container width is constrained.
  - **Ellipsis Forbidden**: Button action labels are NEVER truncated with `text-overflow: ellipsis`. Action verbs must remain fully visible.

---

## 13. Component Token Inventory & Foundation Alias Map

Component tokens reside strictly in `src/tokens/components/` and consume Foundation tiers unidirectionally using the locked Phase 02A kebab-case grammar:

### Button Tokens (`src/tokens/components/button.json`)
```
component.button.primary.background.default     → {color.action.primary.default}
component.button.primary.background.hover       → {color.action.primary.hover}
component.button.primary.background.active      → {color.action.primary.active}
component.button.primary.text-color.default     → {color.action.primary.text}
component.button.primary.border-color.default   → {color.action.primary.default}
component.button.secondary.background.default   → {color.action.secondary.default}
component.button.secondary.border-color.default → {color.action.secondary.border}
component.button.danger.background.default      → {color.action.destructive.default}
component.button.disabled.background           → {color.action.disabled.bg}
component.button.disabled.text-color            → {color.action.disabled.text}
component.button.border-width                   → {border.width.1}
component.button.radius.sm                      → {theme.radius.md}
component.button.radius.md                      → {theme.radius.md}
component.button.radius.lg                      → {theme.radius.lg}
component.button.height.sm                      → {space.32}
component.button.height.md                      → {space.40}
component.button.height.lg                      → {space.48}
component.button.padding-inline.sm              → {space.12}
component.button.padding-inline.md              → {space.16}
component.button.padding-inline.lg              → {space.24}
component.button.gap.sm                         → {space.8}
component.button.gap.md                         → {space.8}
component.button.gap.lg                         → {space.12}
component.button.icon-size.sm                   → {space.16}
component.button.icon-size.md                   → {space.16}
component.button.icon-size.lg                   → {space.20}
component.button.duration                       → {motion.duration.fast}
component.button.easing                         → {motion.easing.standard}
```

### IconButton Tokens (`src/tokens/components/icon-button.json`)
```
component.icon-button.ghost.background.default  → transparent
component.icon-button.ghost.text-color.default  → {color.action.ghost.text}
component.icon-button.border-color.disabled     → transparent
component.icon-button.icon-size.sm              → {space.16}
component.icon-button.icon-size.md              → {space.20}
component.icon-button.icon-size.lg              → {space.24}
component.icon-button.size.sm                   → {space.32}
component.icon-button.size.md                   → {space.40}
component.icon-button.size.lg                   → {space.48}
```

### Typography Mapping
```
Button sm label → text.label.sm (--ds-text-label-sm-*)
Button md label → text.label.md (--ds-text-label-md-*)
Button lg label → text.label.lg (--ds-text-label-lg-*)
```

---

## 14. React API & TypeScript Contracts

### Button Component API
```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;   // Default: 'secondary'
  size?: ButtonSize;         // Default: 'md'
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  loading?: boolean;         // Default: false
  fullWidth?: boolean;       // Default: false
}
```

### IconButton Component API
```tsx
export type IconButtonVariant = 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger';
export type IconButtonSize = 'sm' | 'md' | 'lg';

export interface IconButtonBaseProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: IconButtonVariant; // Default: 'ghost'
  size?: IconButtonSize;       // Default: 'md'
  icon: React.ReactNode;
  loading?: boolean;           // Default: false
}

export type IconButtonProps =
  | (IconButtonBaseProps & { 'aria-label': string; 'aria-labelledby'?: string })
  | (IconButtonBaseProps & { 'aria-labelledby': string; 'aria-label'?: string });
```

---

## 15. Form Behavior & Safe Defaults

- **Default `type="button"`**: Prevents `<button>` placed inside a `<form>` from unintentionally submitting the form when pressed.
- **Explicit `type="submit"`**: Form submit buttons explicitly declare `type="submit"`.
- **Loading Action Interception & Event Bubbling**: When `loading={true}`, the component intercepts click activations at the component level (`e.preventDefault()`). It deliberately does **not** call `e.stopPropagation()`, ensuring parent event listeners (such as analytics, event delegation, and instrumentation) receive the event normally while the semantic action itself is suppressed. Note that Button alone does not claim to prevent all possible form-level duplicate submissions caused elsewhere in an application.
- **Loading Accessible Name Preservation**: Content hiding uses `opacity: 0` without `visibility: hidden;`. This keeps the label node intact within the browser accessibility tree so screen readers announce the button's accessible name (e.g. "Lưu hồ sơ") while the spinner container remains decorative (`aria-hidden="true"`).
- **Internal `aria-busy` Semantics Protection**: Consumer props are spread first (`{...rest}`), followed by DS-controlled invariant attributes. When `loading={true}`, `aria-busy="true"` is strictly enforced and cannot be accidentally overridden by consumer props such as `aria-busy="false"`.
- **Accessible Motion & Prefers-Reduced-Motion**: Under `@media (prefers-reduced-motion: reduce)`, button and content transitions are set to `none`, and spinner rotation is disabled (`animation: none`). The static SVG spinner remains clearly visible so asynchronous loading status remains perceivable without vestibular distress.
- **Brand Primary Token Chain**: Primary buttons map to `--ds-component-button-primary-background-default`, which resolves via `--ds-color-action-primary-default` to `--ds-theme-brand-primary`. Under the Airdata Corporate Theme (`[data-theme="airdata"]`), this resolves to `--ds-primitive-brand-airdata-green` (`#16610E`). Multi-surface panels and brand containers (`.ds-surface--brand`) compute strictly to `#16610E`.

---

## 16. Server Component & Client Component Architecture

- **Narrow `'use client'` Boundary**: `Button.tsx` and `IconButton.tsx` declare `'use client'` at their component module boundaries. Because production buttons implement internal event guards (`handleClick` to intercept activation during `loading=true` or `disabled=true`), attaching an internal event handler without `'use client'` causes React Server Component serialization errors (`Error: Event handlers cannot be passed to Client Component props`).
- **Server Component Rendering Validated**: With the narrow `'use client'` boundary, Server Components in Next.js 14 App Router can seamlessly import and render Button primitives:
  - `<Button>Static action</Button>` renders in Server Components without client wrapper friction.
  - `<Button type="submit">Submit</Button>` inside `<form action={serverAction}>` reliably dispatches Next.js 14 Server Actions.
  - `<Button loading={true}>Saving</Button>` renders safely on server and client.
- **Client Component Interactivity**: In Client Components, consumers pass standard `onClick` callbacks which execute normally when active and are safely intercepted when `disabled` or `loading`.
- **Package Entrypoint Cleanliness**: `src/index.ts` and token exports are clean TypeScript without client boundary lock-in.
- **Verified in Next.js 14 App Router Fixture**: Validated in `qa/next14-fixture` against Next.js `14.2.15` and React `18.3.1`, compiling all routes to static pages with exit code 0.

---

## 17. Package Dependencies & Tooling Architecture

- **`peerDependencies`**:
  - `react`: `^18.3.0 || ^19.0.0`
  - `react-dom`: `^18.3.0 || ^19.0.0`
  - Deliberately bounded to officially validated React versions (React 18.3 baseline and React 19 forward-compatibility). Consuming applications provide their own React runtime, preventing duplicate React copies.
- **`dependencies` (Runtime)**:
  - `clsx`: Lightweight utility (`<1kB`) for conditional class composition.
- **`devDependencies`**:
  - `react`: `18.3.1` (Airdata baseline)
  - `react-dom`: `18.3.1` (Airdata baseline)
  - `@types/react`: `^18.3.12`
  - `@types/react-dom`: `^18.3.1`
  - `typescript`: `5.6.2` (Airdata baseline)
- **Removal of `tailwind-merge`**: The Design System default styles are pure CSS classes using Design System CSS custom properties (`.ds-button`, `--ds-component-button-*`). `tailwind-merge` does not resolve cascade conflicts between consumer Tailwind utilities and component CSS, and imposes unnecessary runtime bundle overhead. `clsx` is sufficient for class composition.

---

## 18. Figma Component Architecture Proposal

To prevent a combinatorial Cartesian-product explosion in Figma (5 variants × 3 sizes × 6 states × 4 icon slots = 720 variants), Figma should expose a maintainable property structure:

### Button Figma Architecture
- **Component Variants**:
  - `Variant`: Primary | Secondary | Subtle | Ghost | Danger
  - `Size`: sm | md | lg
- **Component Booleans**:
  - `Leading Icon`: True | False
  - `Trailing Icon`: True | False
  - `Loading`: True | False
  - `Full Width`: True | False
- **Instance Swap**:
  - `leadingIcon`: Icon Component Instance
  - `trailingIcon`: Icon Component Instance
- **Text Property**:
  - `label`: String

### IconButton Figma Architecture
- **Component Variants**:
  - `Variant`: Ghost | Secondary | Subtle | Primary | Danger
  - `Size`: sm | md | lg
- **Component Booleans**:
  - `Loading`: True | False
- **Instance Swap**:
  - `icon`: Icon Component Instance

---

## 19. Common Anti-Patterns

1. **Anti-pattern: Arbitrary Multiple Primary Buttons**: Placing multiple solid green primary buttons side by side without clear reason confuses the user about which action is canonical. Prefer one primary action per action group or decision region. Multiple primary actions require a clear product-level justification.
2. **Anti-pattern: Routine Cancel as Danger**: Marking "Cancel" in red creates unwarranted anxiety. Cancel simply aborts a dialog; reserve Danger for permanent data loss.
3. **Anti-pattern: IconButton Without Accessible Name**: Rendering `<IconButton icon={<Trash />} />` without `aria-label` or `aria-labelledby` renders the control invisible to assistive technology.
4. **Anti-pattern: Truncating Action Verbs**: Using `text-overflow: ellipsis` on buttons hides crucial words (e.g. "Xóa..." instead of "Xóa vĩnh viễn"). Allow wrapping or expand button width.
5. **Anti-pattern: Hardcoded Tailwind Magic Classes**: Writing `px-[13px] bg-[#16610E]` bypasses design tokens and breaks multi-product theme switching.

---

## 20. Component Verification Checklist

- [x] Renders native `<button>` element
- [x] Deliberate default `type="button"`
- [x] 5 approved variants: primary, secondary, subtle, ghost, danger
- [x] Default variant is `secondary`
- [x] 3 approved sizes: sm (32px), md (40px), lg (48px)
- [x] Default size is `md`
- [x] Native `disabled` attribute implementation
- [x] Loading state preserves exact width (zero layout shift)
- [x] Loading state applies `aria-busy="true"` and suppresses duplicate activation (Activity state != Disabled)
- [x] Locked focus geometry: 2px solid, 2px offset, 0ms appearance
- [x] High-contrast inverse focus ring on brand/dark surfaces (measured 7.64:1 against brand)
- [x] Ref forwarding to `HTMLButtonElement` via `React.forwardRef`
- [x] IconButton enforces accessible name via TypeScript discriminated union
- [x] Zero `transition: all`
- [x] Zero raw hex colors in production styles
- [x] Zero direct primitive color token consumption
- [x] Zero unapproved third-party dependencies (`tailwind-merge` removed, `clsx` only, no Framer Motion, no hard lucide-react dependency)
- [x] Clean primitives without forced `'use client'` boundary
- [x] Non-production QA gallery verified across multiple surfaces and Vietnamese strings

---

## 20. Deferred Future Patterns

The following button patterns are explicitly deferred to future dedicated component phases:
- `ButtonGroup` (segmented action groups)
- `SplitButton` / `DropdownButton` (requires popover/menu component foundation)
- `FloatingActionButton` (FAB)
- `ToggleButton` / `SegmentedControl` (requires persistent pressed state model)
- `LinkButton` / Polymorphic Anchor (`<a>` tag navigation behavior)
