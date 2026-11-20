# Airdata Design System — Component Architecture & Accessibility Contract (Phase 02A)

This document establishes the canonical, framework-neutral Component Architecture and Accessibility Contract for the Airdata Design System. It defines the universal conventions, token consumption patterns, anatomy standards, orthogonal state models, accessibility requirements, shared focus-visible geometry, hit-target sizing, documentation contracts, and QA standards that **all** future UI components will inherit.

> [!IMPORTANT]
> **Status Overview (Phase 02A):**
> - **LOCKED FOUNDATIONS**: Phase 01A through Phase 01H remain strictly locked and unmodified.
> - **SCOPE RESTRICTION**: This phase establishes contracts and specifications only. **No production UI components** (Button, Input, Select, Checkbox, Modal, Card, etc.) are implemented in this phase.
> - **FRAMEWORK NEUTRALITY**: No runtime UI framework (React, Vue, Angular) is introduced. Contracts are platform- and framework-agnostic.
> - **PROVISIONAL BOUNDARIES**: Stacking order / z-index architecture and Dark Mode remain strictly **PROVISIONAL**.
> - **PROPOSED FOR APPROVAL**: The Component Token Naming Grammar, Anatomy Taxonomy, Orthogonal State Model, Native HTML First Policy, Accessible Name/Description Contracts, Shared Focus-Visible Geometry (2px ring / 2px offset), Target-Size Strategy, Size Vocabulary (`sm`, `md`, `lg`), Component API Principles, and Documentation/QA Checklists are proposed for review and approval.

---

## 1. Foundation Consumption Map

All future components must consume locked Foundations according to their explicit architectural domain responsibilities. Bypassing semantic layers or inventing ad-hoc values is strictly forbidden.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        FOUNDATION CONSUMPTION MAP                      │
├──────────────────────┬─────────────────────────────┬───────────────────┤
│ Foundation Domain    │ Canonical Target Token Tier │ Prohibited Pattern│
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Color                │ Semantic Color Roles        │ Raw hex codes,    │
│                      │ (`color.action.*`,          │ direct primitive  │
│                      │  `color.text.*`,            │ `color.neutral.*` │
│                      │  `color.border.*`,          │                   │
│                      │  `color.surface.*`,         │                   │
│                      │  `color.background.*`,      │                   │
│                      │  `color.focus.*`)           │                   │
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Typography           │ Semantic Typography Roles   │ Hardcoding        │
│                      │ (`text.label.*`,            │ "Airdata UI",       │
│                      │  `text.body.*`,             │ raw pixel fonts   │
│                      │  `text.heading.*`)          │                   │
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Spacing              │ Primitive Spacing Scale     │ Redundant semantic│
│                      │ (`space.2`, `space.4`,      │ spacing aliases   │
│                      │  `space.8`, `space.12`,     │                   │
│                      │  `space.16`, `space.24`)    │                   │
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Radius               │ Theme Radius Contract       │ Raw primitive     │
│                      │ (`theme.radius.none`,       │ `radius.*`        │
│                      │  `theme.radius.sm`,         │ (bypasses brand   │
│                      │  `theme.radius.md`,         │  theming)         │
│                      │  `theme.radius.lg`,         │                   │
│                      │  `theme.radius.full`)       │                   │
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Border Width         │ Primitive Border Width      │ Raw pixel widths  │
│                      │ (`border.width.0`, `1`, `2`)│ (border color uses│
│                      │                             │  semantic colors) │
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Elevation / Shadow   │ Theme Elevation Contract    │ Raw box-shadow    │
│                      │ (`theme.elevation.none`,    │ strings in CSS    │
│                      │  `theme.elevation.low`,     │                   │
│                      │  `theme.elevation.medium`,  │                   │
│                      │  `theme.elevation.high`)    │                   │
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Motion               │ Primitive Duration & Easing │ Semantic motion   │
│                      │ (`motion.duration.*`,       │ pass-through,     │
│                      │  `motion.easing.*`)         │ spring bounce     │
├──────────────────────┼─────────────────────────────┼───────────────────┤
│ Responsive / Layout  │ Breakpoints for Page Shell; │ Hardcoding view-  │
│                      │ Intrinsic / Container-aware │ port media queries│
│                      │ for Component Internals     │ in components     │
└──────────────────────┴─────────────────────────────┴───────────────────┘
```

---

## 2. Component Token Architecture & Naming Grammar

Component Tokens (Tier 4) exist exclusively when a token provides **stable, component-specific meaning** that cannot be satisfied by standard semantic roles.

### 2.1 Canonical Naming Structure
Component tokens follow a strict, predictable dot-separated grammar:

$$\text{component}.\langle\text{component}\rangle.[\langle\text{variant}\rangle?].[\langle\text{part}\rangle?].\langle\text{property}\rangle.[\langle\text{state}\rangle?]$$

#### Segment Rules:
1. **`component`** *(Fixed Namespace)*: Identifies the token as Tier 4 component-scoped.
2. **`<component>`** *(Required)*: The component noun in kebab-case (e.g., `button`, `input`, `checkbox`, `modal`).
3. **`[<variant>?]`** *(Optional)*: Included **only** when the component has distinct visual/structural variants (e.g., `primary`, `secondary`, `subtle`, `ghost`, `danger`). Omitted when the property is universal across all variants (e.g., `component.button.radius`).
4. **`[<part>?]`** *(Optional)*: Anatomical sub-element (e.g., `root`, `label`, `leading`, `trailing`, `indicator`, `container`). Omitted when the property applies to the component root/container as a whole.
5. **`<property>`** *(Required)*: Explicit visual CSS property or geometry attribute using logical-property terminology where practical. Never use generic or ambiguous names such as `"border"` when the token controls border color.
   - Preferred explicit properties:
     - `background` (surface/fill color)
     - `text-color` (label/content color)
     - `border-color` (boundary stroke color)
     - `border-width` (boundary stroke thickness)
     - `radius` (corner curvature)
     - `padding-inline` (horizontal internal spacing)
     - `padding-block` (vertical internal spacing)
     - `gap` (inter-element spacing between slots)
     - `height` / `min-height` (vertical sizing)
     - `icon-size` (adornment bounding box)
     - `shadow` (elevation effect)
     - `duration` / `easing` (motion parameters)
6. **`[<state>?]`** *(Optional)*: Included **only** when the property varies across interaction or availability states (e.g., `default`, `hover`, `active`, `focus-visible`, `disabled`, `invalid`). Omitted for static properties (e.g., `radius`, `font-size`, `border-width`).

### 2.2 Illustrative Future Component Token Examples (Conceptual Only — Not Implemented in Source)
* `component.button.primary.background.default` $\rightarrow$ `{color.action.primary.default}`
* `component.button.primary.background.hover` $\rightarrow$ `{color.action.primary.hover}`
* `component.button.primary.background.active` $\rightarrow$ `{color.action.primary.active}`
* `component.button.primary.text-color.default` $\rightarrow$ `{color.action.primary.text}`
* `component.button.radius` $\rightarrow$ `{theme.radius.md}`
* `component.input.background.default` $\rightarrow$ `{color.background.default}`
* `component.input.border-color.default` $\rightarrow$ `{color.border.default}`
* `component.input.border-color.hover` $\rightarrow$ `{color.border.strong}`
* `component.input.border-color.focus` $\rightarrow$ `{color.border.focus}`
* `component.input.border-color.invalid` $\rightarrow$ `{color.border.error}`
* `component.input.border-width` $\rightarrow$ `{border.width.1}`
* `component.input.text-color.default` $\rightarrow$ `{color.text.primary}`
* `component.input.text-color.placeholder` $\rightarrow$ `{color.text.tertiary}`

---

## 3. Component Anatomy Principles

Component anatomy defines the functional parts of a component. Anatomy names describe **purpose and intent**, never internal DOM quirks, CSS layout techniques, or transient visual styling.

### 3.1 Canonical Anatomical Vocabulary
When a component exposes composite parts or template slots, it must select from this standardized taxonomy:
* **`root`**: The outermost wrapper bounding the component and its accessibility tree boundaries.
* **`container`**: The primary visual surface/shell (e.g., the input box or card panel).
* **`label`**: The primary human-readable title or text identifier.
* **`content`**: The main payload area (e.g., card body, dialog body).
* **`leading`**: Preceding adornment slot positioned before the main label/content (e.g., prefix icon, avatar).
* **`trailing`**: Succeeded adornment slot positioned after the main label/content (e.g., suffix icon, dropdown caret, clear button).
* **`indicator`**: Visual toggle or status marker (e.g., checkbox checkmark, radio pip, switch thumb).
* **`description`**: Supporting helper copy providing supplementary instructions.
* **`message`**: Dynamic validation feedback, error alerts, or warning messages.

### 3.2 Anatomy Rules:
- **No Universal Mandate**: Only components that genuinely require sub-parts adopt these names. Simple components (e.g., `Divider`) do not invent fictional slots.
- **Decoupled from DOM**: Refactoring internal `div` wrappers or CSS flex containers must never break the public anatomical slot contract.
- **Explicit Optionality**: Slots (`leading`, `trailing`, `description`, `message`) are strictly optional and must collapse gracefully when empty without generating empty DOM nodes or phantom whitespace.

---

## 4. Component State Model: 6 Orthogonal State Axes

Component states must **never** be modeled as a flat, mutually exclusive enumeration. In real-world enterprise applications, multiple states coexist simultaneously (e.g., a field can be simultaneously `invalid`, `focus-visible`, and `editable`).

Airdata establishes **6 Orthogonal State Axes**:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        6 ORTHOGONAL STATE AXES                         │
├────────────────────┬───────────────────────────────────────────────────┤
│ Axis               │ Permitted Values                                  │
├────────────────────┼───────────────────────────────────────────────────┤
│ 1. Interaction     │ default | hover | active | focus-visible          │
│ 2. Availability    │ enabled | disabled                                │
│ 3. Validity        │ neutral | invalid                                 │
│ 4. Selection       │ unselected | selected | checked | indeterminate |  │
│                    │ pressed                                           │
│ 5. Editability     │ editable | readonly                               │
│ 6. Activity        │ idle | loading                                    │
└────────────────────┴───────────────────────────────────────────────────┘
```

1. **Interaction Axis** *(Transient User Physical State)*:
   - `default`: Resting baseline state.
   - `hover`: Pointer cursor positioned over interactive boundary.
   - `active`: Physical actuation in progress (e.g., mouse button held down, spacebar depressed).
   - `focus-visible`: Keyboard focus ring active via sequential navigation.
2. **Availability Axis** *(Readiness for User Input)*:
   - `enabled`: Fully operational and receptive to user commands.
   - `disabled`: Operationally inert, suppressed from pointer/keyboard activation.
3. **Validity Axis** *(Constraint Satisfaction)*:
   - `neutral`: Normal, unvalidated, or valid state.
   - `invalid`: Validation constraint violated; error message active.
4. **Selection Axis** *(Persistent Choice / State Latching)*:
   - `unselected` / `unchecked` / `unpressed`: Inactive selection state.
   - `selected`: Chosen item in single/multi-selection collections (e.g., tabs, listbox).
   - `checked`: Checked binary or tri-state item (e.g., checkbox, radio, switch).
   - `indeterminate`: Mixed selection state across child items.
   - `pressed`: Latching state for 2-state toggle buttons.
5. **Editability Axis** *(Data Mutation Capability)*:
   - `editable`: Standard interactive read-write capability.
   - `readonly`: Value is inspectable, selectable, and copyable, but cannot be modified.
6. **Activity Axis** *(Asynchronous Processing)*:
   - `idle`: Ordinary resting state with no pending background operations.
   - `loading`: Async task in flight; busy state active.

---

## 5. State Terminology & Composition Rules

### 5.1 Active vs Pressed Distinction
* **`active`** refers strictly to the **transient physical actuation** state (CSS `:active`). It triggers upon mousedown/touchdown/keydown and extinguishes immediately upon release.
* **`pressed`** refers to a **persistent semantic state** for toggle controls (`aria-pressed="true"`). It remains latched until the user explicitly toggles it off.
* **Terminology Table**:
  - `active`: Physical mouse-down / key-down actuation.
  - `pressed`: 2-state toggle button state (`aria-pressed`).
  - `checked`: Form input toggle state (`aria-checked` on Checkbox, Radio, Switch).
  - `selected`: Collection choice (`aria-selected` on Tab, Option, Segmented Control).

### 5.2 Canonical Baseline Term: `default`
* **Decision**: **`default`** is the canonical baseline state term across Airdata tokens, code APIs, Figma component properties, and documentation.
* **Rationale**:
  - Already consistent with locked semantic token naming (`color.action.primary.default`, `color.action.secondary.default`, `color.surface.default`, `color.background.default`, `color.border.default`).
  - Clear and unambiguous across design specifications and code documentation.
  - Avoids introducing parallel or competing `"rest"` / `"resting"` terminology in token paths.
  - *Note*: "Rest" or "resting" may be used descriptively in explanatory prose (e.g., "motion settles to rest"), but the canonical token, property, and code symbol is strictly `default`.

### 5.3 State Precedence & Composition Matrix

```
┌──────────────────┬─────────────────┬─────────────────┬─────────────────┬─────────────────┐
│ State Combos     │ hover           │ active          │ focus-visible   │ invalid         │
├──────────────────┼─────────────────┼─────────────────┼─────────────────┼─────────────────┤
│ disabled         │ SUPPRESSED      │ SUPPRESSED      │ SUPPRESSED      │ SUPPRESSED      │
│ readonly         │ Permitted       │ Permitted       │ PERMITTED       │ Permitted       │
│ loading          │ Permitted (opt) │ SUPPRESSED      │ PERMITTED       │ Permitted       │
│ invalid          │ Permitted       │ Permitted       │ COEXISTS        │ —               │
│ selected/checked │ Permitted       │ Permitted       │ COEXISTS        │ Permitted       │
└──────────────────┴─────────────────┴─────────────────┴─────────────────┴─────────────────┘
```

#### Composition Rules:
1. **Disabled suppresses pointer/keyboard interaction**: When `disabled="true"`, `hover` and `active` visuals are completely suppressed.
2. **Focus-visible never erases Invalid**: When an invalid control receives keyboard focus, the 2px focus ring renders outside the control while the 1px/2px inner error border remains red. Both meanings are distinctly visible simultaneously.
3. **Readonly is NOT Disabled**: A readonly control remains focusable where native semantics support it, readable by screen readers, selectable, copyable, and submittable.
4. **Loading is NOT inherently Disabled**: Loading prevents duplicate execution/actuation, but preserves dimensional stability, accessible names, and focusability where appropriate.

---

## 6. Native HTML First & Accessibility Contracts

### 6.1 Native HTML Semantics First
* **Mandate**: Whenever a standard HTML element exists (`<button>`, `<input>`, `<textarea>`, `<select>`, `<fieldset>`, `<legend>`), it **must** be utilized.
* **Anti-Pattern**: Recreating button semantics using `<div role="button">` or `<span onClick>` is strictly prohibited. Native elements provide keyboard actuation (`Enter`, `Space`), focus management, form association, and accessibility tree wiring natively without code overhead or browser bugs.
* **Role of ARIA**: ARIA is progressive enhancement. It communicates dynamic state changes (`aria-expanded`, `aria-busy`, `aria-invalid`, `aria-describedby`), not a substitute for proper semantic tags.

### 6.2 Accessible Name Contract
Every interactive component must expose a distinct, programmatically determined accessible name.
* **Valid Mechanisms (depending on component semantics)**:
  1. **Visible text**: Primary mechanism (e.g., `<button>Save</button>`).
  2. **Associated `<label>`**: Form controls bound via `<label for="id">` or nested `<label>`.
  3. **Visually hidden text**: Screen-reader-only text elements (e.g. `<span class="sr-only">`) where visual design calls for an icon or symbolic presentation.
  4. **`aria-label`**: Direct accessible naming attribute where appropriate.
  5. **`aria-labelledby`**: References an existing visible heading or text element that names the control.
* **Icon-Only Interactive Controls**: An accessible name is mandatory, but the exact implementation mechanism (`aria-label`, visually hidden text, or `aria-labelledby`) is component-specific and determined by component specifications. Do NOT mandate `aria-label` as the only solution.
* **Decorative vs. Meaningful Graphics**:
  - Decorative icons that duplicate existing visible accessible text should normally be excluded from the accessibility tree using `aria-hidden="true"`.
  - Meaningful standalone graphics, status icons, or indicators must NOT be hidden from assistive technology and must provide accessible descriptions.
* **Placeholder Prohibition**: Placeholder text (`placeholder="..."`) is transient, low-contrast, and disappears on input; it must **never** be treated as the only field label.

### 6.3 Description & Validation Message Association Contract
* **Semantic Requirement**: Helper text, contextual guidance, and validation messages must be programmatically associated with the relevant control where appropriate so assistive technology users can perceive the relationship.
* **Possible Implementation Mechanisms**:
  - `aria-describedby`: For supplementary helper text, hints, or instructions.
  - `aria-errormessage`: For validation error messages where appropriate and supported by target user agents.
  - Native semantic relationships: native `<label>` / `<fieldset>` / `<legend>` for structural group associations.
  - Component-specific accessible relationships designed in future component specifications.
* **Flexibility Rule**: Phase 02A defines the association contract; it does NOT lock one universal ARIA attribute implementation for all controls (Do NOT mandate `aria-errormessage` universally).

---

## 7. Focus-Visible Contract & Candidate Geometry (Pending Human Review)

### 7.1 Candidate Geometry Specification
Phase 01B locked focus colors. Phase 02A proposes a shared **candidate focus-visible geometry** for visual evaluation (Candidate Status: NOT LOCKED YET):
* **Outline Width**: `2px` solid.
* **Outline Offset**: `2px` separation gap.
* **Outline Style**: `solid`.
* **Transition Duration**: `motion.duration.none` (`0ms`). Focus indication must be **instantaneous** with zero animation lag.
* **CSS Candidate**:
  ```css
  :focus-visible {
    outline: 2px solid var(--ds-color-focus-ring);
    outline-offset: 2px;
  }
  ```
* **Technical Note on `outline-offset`**:
  - `outline-offset` pushes the outline outward from the element border; outline-offset does NOT have an independent color. The 2px offset simply exposes whatever underlying surface or background color sits between the component boundary and the outline.
  - Statements such as "offset color = white" or "offset color = green" are technically inaccurate for plain CSS outlines. If an explicit dual-color focus indicator (e.g. inner light ring + outer dark ring) is required for high-contrast multi-surface immunity, that requires a separate multi-layer implementation (such as multiple shadows/outlines) and must be explicitly evaluated during individual component specifications.

### 7.2 Multi-Surface Evaluation & Contrast Measurements
* **White Default Surface (`#FFFFFF`) & Light Canvas (`#F8FAFC`)**:
  - `color.focus.ring` = Airdata Green `#16610E` (`{theme.brand.focus}`).
  - Measured contrast ratio against `#FFFFFF` is **7.64:1**, exceeding the relevant 3:1 non-text/focus adjacency target where applicable.
* **Subtle Neutral Surface (`#F1F5F9`)**:
  - Measured contrast ratio of `#16610E` against `#F1F5F9` is **6.95:1**, exceeding the relevant 3:1 non-text/focus adjacency target where applicable.
* **Solid Brand Green Surface (`#16610E`)**:
  - A standard green focus outline fails adjacency contrast against an identical brand green surface.
  - Components rendered on brand-colored surfaces must employ inverse focus treatment using the locked token `color.focus.ringInverse` = `#FFFFFF` (`{color.neutral.0}`), which achieves a measured contrast ratio of **7.64:1** against `#16610E`, exceeding the relevant 3:1 non-text/focus adjacency target where applicable.
* **Contrast Claim Qualification**:
  - High numeric color ratios between token pairs do not represent blanket WCAG compliance claims. Focus appearance must eventually be validated against actual component boundaries and adjacent colors under WCAG 2.2 Success Criterion 2.4.13 (Focus Appearance) when real UI boundaries are implemented.

### 7.3 Focus vs Invalid Coexistence
When an invalid form control receives keyboard focus:
* The control's border displays `color.border.error` (`#E11D48` / `rose.600`).
* The outer focus ring displays `color.focus.ring` (`#16610E`) separated by the 2px offset gap.
* Result: The error indication and the active keyboard focus position remain simultaneously distinguishable without masking or replacing each other.

---

## 8. State Contracts: Disabled, Readonly, Loading, Invalid, Required

### 8.1 Disabled Contract & `disabled` vs `aria-disabled="true"`
* **Visual Principle**: Disabled indication must **never** rely solely on `opacity: 0.5`. It must consume dedicated semantic tokens:
  - Text: `color.text.disabled` (`{color.neutral.400}`)
  - Background: `color.background.disabled` / `color.surface.disabled` (`{color.neutral.100}`)
  - Border: `color.border.disabled` (`{color.neutral.200}`)
* **Cursor Guidance**:
  - Do NOT mandate `cursor: not-allowed` globally. Cursor styling is supplementary and must not be the sole indication of state. Native/default cursor behavior may be acceptable depending on platform and component ergonomics. Exact cursor behavior should be decided per component/platform.
* **Core Interaction Rule**:
  - No activation may occur when disabled; visual disabled indication must be clear; native disabled semantics should be utilized where appropriate.
* **Attribute Boundary**:
  - **`disabled` (Native)**: Preferred for native HTML elements when native disabled behavior is desired. It natively prevents interaction, removes the element from sequential keyboard navigation (tab order), and suppresses form submission.
  - **`aria-disabled="true"`**: Communicates disabled semantics to assistive technology, but does NOT automatically:
    - prevent interaction or click events
    - remove an element from the tab order
    - add an element to the tab order
    - suppress events
  - Focusability and interaction behavior depend strictly on the underlying HTML element and the component specification. `aria-disabled="true"` may be appropriate when a disabled control needs to remain discoverable or focusable (for example, allowing a keyboard user to tab to a disabled button to perceive an explanatory tooltip or message), but that behavior must be explicitly designed and implemented by the component specification. Do NOT treat `aria-disabled` as a generic replacement for native `disabled`.

### 8.2 Readonly Contract
* Readonly remains strictly distinct from disabled.
* Native readonly controls are generally still focusable without requiring a forced `tabindex="0"`. Remove `tabindex="0"` as a universal readonly requirement.
* **Conceptual Behavior**:
  - The value remains exposed to users and assistive technology.
  - User editing/mutation is prevented.
  - Focus and text selection may remain available where native semantics support it.
  - Readonly values may participate in standard form submission depending on control semantics.
  - Visually distinct from disabled: maintains standard readable text contrast (`color.text.primary`) and normal field background.
  - Exact behavior remains component-specific.

### 8.3 Loading Contract
* `loading` represents an active asynchronous operation (activity axis).
* **Assistive Technology Status**:
  - Loading components must expose meaningful status to assistive technology when asynchronous activity affects user understanding or interaction.
  - Do NOT universally require `aria-busy="true"` on every loading control; `aria-busy` may be appropriate depending on the affected container or component pattern.
* **Dimensional Stability**: Preserve layout dimensions where practical. Loading spinners or replacement indicators must not trigger cumulative layout shifts.
* **Accessible Labels**: Do not replace accessible labels with spinner-only visual content; accessible names must be preserved during loading.
* **Reduced Motion**: Reduced-motion users must receive equivalent state feedback (e.g., a static badge, calm progress label, or subtle opacity pulse) rather than high-frequency infinite spinning.

### 8.4 Invalid & Required Contracts
* **Invalid Contract**:
  - Invalid state must never be communicated by color alone (WCAG 1.4.1).
  - Do NOT require warning/error iconography for every invalid component.
  - Requirement: Invalid state should combine appropriate visual and accessible semantics. Potential signals include:
    - border/color (`color.border.error`)
    - descriptive text message
    - iconography where useful and appropriate
    - `aria-invalid="true"`
    - associated validation description
  - Exact visual and programmatic composition is component-specific.
* **Required Contract**:
  - Native `required` semantics should be preferred when available.
  - Do NOT mandate redundant `aria-required="true"` on native form controls when native semantics already expose the required state.
  - `aria-required="true"` may be used where appropriate for custom controls lacking native semantics.
  - Visual required indicators (such as asterisks) are supplementary and must not be the sole accessible communication of required status.

---

## 9. Touch & Pointer Target Strategy

### 9.1 Visual Control Size vs Interactive Hit Target Area
Airdata explicitly distinguishes **visual control geometry** from **interactive hit target geometry**:
* Dense enterprise desktop interfaces require compact visual controls (e.g., 28px or 32px toolbars).
* Interactive target areas must accommodate varied pointer devices and input modalities without mis-clicks.

### 9.2 Target Sizing Reference & Modality Guidance
1. **Design Target Reference (Fine Pointer / Mouse)**:
   - WCAG 2.2 SC 2.5.8 includes a 24 CSS pixel target-size requirement with defined exceptions and spacing conditions.
   - Airdata uses 24px as a minimum design reference, NOT an unconditional universal compliance claim.
2. **Ergonomic Preferred Target (Touch-Oriented Contexts)**:
   - A target area around **$44 \times 44\text{px}$** (44 CSS px) serves as a Design System ergonomic preferred target for touch-oriented contexts.
3. **Modality & Input Flexibility**:
   - Do NOT rely exclusively on `@media (pointer: coarse)` because hybrid devices (e.g. touchscreen laptops, convertibles, trackpads) and multiple simultaneous input modalities exist.
   - Future component specifications may increase hit areas based on:
     - product context and user task density
     - expected input modality
     - responsive layout and viewport space
     - component semantics and mis-click severity
   - Target area expansion may be accomplished via intrinsic layout padding or transparent hit-target pseudo-elements (`::before`) without disrupting dense visual boundaries.

---

## 10. Size Vocabulary & Size vs Density Strategy

### 10.1 Canonical Size Vocabulary: `sm`, `md`, `lg`
Future interactive controls share a standardized 3-tier size vocabulary:
* **`sm`**: Compact / high-density controls (dense data grids, toolbars, compact tables).
* **`md`**: Standard / default control sizing across enterprise web surfaces.
* **`lg`**: Prominent / touch-friendly controls (hero call-to-actions, mobile forms).

```typescript
export type ComponentSize = 'sm' | 'md' | 'lg';
```

#### Sizing Rules:
- **No Compulsory Adoption**: Not all components implement all three sizes. Simple components implement only what their use-case demands.
- **Heights Deferred**: Specific pixel heights (e.g., 32px vs 40px) belong to individual component specifications, not the universal foundation.

### 10.2 Size vs Density Boundary
* **Component Size** (`size="sm" | "md" | "lg"`): A component-local parameter affecting individual element padding, font-size, and icon scale.
* **Interface Density**: A macro layout mode (e.g., dense tabular workbench vs comfortable document reading).
* **Boundary Rule**: Do **not** create global density tokens (`theme.compact`, `theme.comfortable`) in this phase. Density modes will be implemented by binding component-local size defaults within layout contexts.

---

## 11. Icon Sizing Boundary

* **Geometric Scale**: Icons inside components must conform to standard bounding boxes aligned with typography line-heights ($16\text{px}$, $20\text{px}$, $24\text{px}$).
* **SVG Purity**: Pure vector SVGs only. Icon fonts or font-glyph hacks are strictly prohibited.
* **Accessibility**:
  - Decorative icons accompanying text: `aria-hidden="true"`.
  - Standalone action icons (e.g., icon buttons): Mandatory `aria-label`.

---

## 12. Component API Principles & Boundaries

### 12.1 Public API Guidelines
* **Avoid Boolean-Prop Explosions**: Never use competing booleans (`<Button primary secondary small large />`).
* **Use Explicit String Enums**:
  - `variant="primary" | "secondary" | "subtle" | "ghost"`
  - `size="sm" | "md" | "lg"`
* **Boolean Props for Genuine Binary States**: Permitted only for true boolean conditions: `disabled`, `loading`, `readOnly`, `required`.

### 12.2 Controlled vs Uncontrolled Boundary
Stateful form components should support both usage modes:
* **Controlled**: Exposes `value` and `onChange` (or framework-equivalent callback).
* **Uncontrolled**: Exposes `defaultValue` and relies on internal state / native form submission.

### 12.3 Semantic Event Contracts
Component callbacks must emit high-level semantic actions rather than raw DOM event payloads:
* Emit `onSelect(value)` instead of leaking internal click bubbling.
* Suppress all events when `disabled="true"` or `loading="true"`.
* Unify keyboard activation (`Enter`, `Space`) and pointer clicks into the same semantic action handler.

---

## 13. Universal Keyboard Contract Scope (Component-Specific Keyboard Maps Deferred to Component Phase)

Phase 02A establishes the shared keyboard behavioral contract rather than locking premature component-specific key maps (such as Button key maps, Radio roving tabindex, or Combobox navigation rules). Component-Specific Keyboard Maps Deferred to Component Phase:

* **Mandatory Component Keyboard Documentation**:
  Every interactive component specification must explicitly define and document:
  1. **Focus Entry**: How the element receives focus during sequential keyboard navigation (e.g., standard tab navigation vs composite roving tabindex vs programmatic focus management).
  2. **Activation Behavior**: Specific keys that actuate the control (e.g., `Enter`, `Space`) and convergence with pointer click handlers.
  3. **Navigation Keys**: Directional keys (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`, `PageUp`, `PageDown`) where component semantics require internal item navigation.
  4. **Escape Behavior**: Dismissal and cancellation keystrokes where modal, overlay, or transient popover surfaces are involved.
  5. **Disabled-Item Behavior**: How disabled items behave when encountered during keyboard navigation (skipped vs focusable with suppressed action).
  6. **Focus Management**: Focus restoration on close/dismissal, initial focus placement, and focus trapping where applicable.
  7. **Relationship to Native HTML Behavior**: Clear documentation of whether keyboard mechanics rely on browser-native behavior (e.g. `<button>`, `<input>`) or supplementary event handlers.
* **Component-Specific Implementation**: Exact keyboard interaction patterns will be established in individual component specifications adhering to native HTML capabilities and established W3C WAI-ARIA authoring practices.

---

## 14. Responsive Component Contract

* **Intrinsic Over Viewport**: Components must adapt based on their available container space rather than hardcoded viewport breakpoints (`breakpoint.md`, `breakpoint.lg`).
* **Container-Aware Layout**: Prefer CSS Flexbox (`flex-wrap`), CSS Grid (`minmax()`), and modern Container Queries (`@container`) over global media queries.
* **No Mobile-Only Forks**: Avoid creating separate `MobileButton` or `DesktopInput` variants. Components must reflow gracefully across all container widths.

---

## 15. Figma Component Architecture & State Boundary

### 15.1 Figma Component Property Mapping
* **Variant Properties**: Used strictly for mutually exclusive structural choices (`variant`, `size`).
* **Boolean Properties**: Used for optional slots or binary features (`hasLeadingIcon`, `hasTrailingIcon`, `hasDescription`).
* **Instance Swap Properties**: Used for replaceable icons or nested badges.
* **Text Properties**: Used for editable label and helper strings.

### 15.2 Runtime State Boundary vs Figma Variants
* **Anti-Combinatorial Principle**: Do **not** create a static Figma variant for every Cartesian product of runtime states (e.g., `invalid + focused + hovered + pressed + selected`).
* **Boundary**:
  - Figma components represent key documentation states (`default`, `hover`, `disabled`).
  - Complex orthogonal composition (`invalid` + `focus-visible`) is governed by code implementation and verified via automated QA fixtures.

---

## 16. Component Naming Conventions & Composition

* **Clear Nouns**: Use clean, descriptive nouns (`Button`, `TextInput`, `Checkbox`, `Modal`).
* **Unbranded Names**: Do not prefix component names with "Airdata" (e.g., use `Button`, not `AirdataButton`). Package scoping (`@airdata/design-system`) provides system identity.
* **Composition over Mega-Components**: Prefer small, focused, composable components (`Card`, `CardHeader`, `CardBody`) over monolithic mega-components with 50 configuration flags.
* **Prohibition of Generic "Box" Primitive**: Layout abstractions (`Box`, `Stack`, `Flex`) are deferred until layout composition is reviewed with real product applications.

---

## 17. Stacking Order (Z-Index) & Dark Mode Boundaries

* **Stacking Order & Z-Index**: Remains **PROVISIONAL**. Overlay components (`Modal`, `Drawer`, `Popover`, `Tooltip`) will undergo a dedicated stacking architecture review before overlay components are implemented.
* **Dark Mode**: Remains **PROVISIONAL**. Components must strictly consume semantic tokens (`color.surface.*`, `color.text.*`, `color.border.*`) so that the finalized Dark Mode theme can map roles seamlessly without component code modifications.

---

## 18. Component Documentation Contract

Every future component specification must provide these mandatory sections:
1. **Overview & Purpose**
2. **When to Use vs When Not to Use**
3. **Anatomy & Slots**
4. **Variants & Sizing**
5. **State Composition Matrix**
6. **Accessibility Contract (Roles, ARIA, Focus)**
7. **Keyboard Interactions**
8. **Token Consumption Map**
9. **Figma Property Strategy**
10. **Code API (Props, Events, Slots)**
11. **Responsive Behavior**
12. **Anti-Patterns & Misuse**
13. **QA Verification Checklist**

---

## 19. Component QA Verification Checklist

Every future component must pass this shared verification checklist prior to release:
- [ ] **Default Visual State**: Renders correctly against default light canvas and surfaces.
- [ ] **Hover & Active Feedback**: Micro-interaction feedback renders reliably where applicable.
- [ ] **Keyboard Focus-Visible**: Candidate 2px solid ring with 2px offset displays immediately on keyboard tab entry.
- [ ] **Disabled State**: Non-interactive, accessible tree evaluated, no dependence on opacity alone.
- [ ] **Readonly State**: Non-editable, focusable where native semantics support it, distinct from disabled.
- [ ] **Loading State**: Dimensionally stable where practical (minimizing layout shift), meaningful status communicated.
- [ ] **Invalid & Focus Coexistence**: Focus ring and error indication both clearly distinguishable simultaneously.
- [ ] **Accessible Name**: Programmatically determined name verified via accessibility inspector.
- [ ] **Text Resizing (200% Zoom)**: Content reflows without text truncation or clipping.
- [ ] **Vietnamese Content Tolerance**: Multi-accented strings (`Đăng ký thành công`, `Thông tin tài khoản`, `Thử lại ngay`) clear line-heights without diacritic clipping.
- [ ] **Target Size Reference**: Applicable fine pointer design reference ($24\text{px}$) and touch-oriented preferred target ($44\text{px}$) evaluated.
- [ ] **Narrow Containers & Long Labels**: Layout tolerates narrow widths and lengthy copy gracefully.
- [ ] **Reduced Motion**: Transitions respect `prefers-reduced-motion: reduce` where motion exists.
- [ ] **Contrast Validation**: Applicable text, non-text, and focus-indicator contrast checks evaluated against adjacent boundaries.

---

## 20. Summary of Architectural Decisions (Phase 02A)

| Architectural Domain | Decision / Contract | Status |
|---|---|---|
| **Foundation Consumption** | Color $\rightarrow$ Semantic; Typography $\rightarrow$ Semantic; Spacing $\rightarrow$ Primitives; Radius $\rightarrow$ Theme Contract; Elevation $\rightarrow$ Theme Contract; Motion $\rightarrow$ Primitives | **PROPOSED FOR APPROVAL** |
| **Component Token Grammar** | Explicit property naming (`component.<component>.<variant?>.<part?>.<property>.<state?>`) | **PROPOSED FOR APPROVAL** |
| **Anatomy Taxonomy** | Purpose-based (`root`, `container`, `label`, `content`, `leading`, `trailing`, `indicator`, `description`, `message`) | **PROPOSED FOR APPROVAL** |
| **State Model** | 6 Orthogonal Axes (Interaction, Availability, Validity, Selection, Editability, Activity) | **PROPOSED FOR APPROVAL** |
| **Active vs Pressed** | `active` = transient physical press; `pressed` = persistent toggle latch | **PROPOSED FOR APPROVAL** |
| **Baseline State Term** | **`default`** (replaces inconsistent use of `rest`) | **PROPOSED FOR APPROVAL** |
| **HTML / ARIA Policy** | Native HTML semantics first; ARIA as progressive enhancement | **PROPOSED FOR APPROVAL** |
| **Accessible Name Contract** | Mandatory accessible name (visible text, `<label>`, visually hidden text, `aria-label`, `aria-labelledby`) | **PROPOSED FOR APPROVAL** |
| **Description / Error Association** | Programmatic association where appropriate (`aria-describedby`, `aria-errormessage`, fieldset/legend) | **PROPOSED FOR APPROVAL** |
| **Focus-Visible Geometry** | `2px` solid ring, `2px` offset (exposing surface), instant `0ms` transition | **CANDIDATE (PENDING REVIEW)** |
| **Focus vs Invalid** | Focus ring outside 2px offset + inner error red border (simultaneous coexistence) | **CANDIDATE (PENDING REVIEW)** |
| **Target Sizing Policy** | $24\text{px}$ minimum design reference (with SC exceptions); $44\text{px}$ touch-oriented preferred target | **PROPOSED FOR APPROVAL** |
| **Size Vocabulary** | `sm`, `md`, `lg` for interactive controls | **PROPOSED FOR APPROVAL** |
| **Size vs Density** | Component-local size distinct from macro container density | **PROPOSED FOR APPROVAL** |
| **Keyboard Contract Scope** | Universal documentation contract; exact key maps deferred per component | **PROPOSED FOR APPROVAL** |
| **API Principles** | Explicit enums over boolean prop explosion; semantic event payloads | **PROPOSED FOR APPROVAL** |
| **Documentation & QA** | Mandatory 13-section documentation template; 14-item QA checklist with Vietnamese support | **PROPOSED FOR APPROVAL** |
| **Z-Index & Stacking** | Deferred to dedicated overlay foundation phase | **PROVISIONAL** |
| **Dark Mode Overrides** | Deferred to dedicated dark mode phase | **PROVISIONAL** |
| **Production UI Components** | No components created in this phase | **LOCKED / FUTURE** |

---

## 21. Future Component Implementation Order (Guidance Only)

When component implementation begins in subsequent phases, development should proceed in logical dependency order:
1. **Button & IconButton** *(Baseline interactive action contract)*
2. **Text Input & Textarea** *(Form entry, labels, helper text, validation messages)*
3. **Checkbox, Radio, & Switch** *(Selection and toggle semantics)*
4. **Select & Combobox** *(Dropdown selection and popover grounding)*
5. **Card & Surface Containers** *(Content presentation and elevation hierarchy)*
6. **Overlay Containers (Dialog / Drawer / Popover / Tooltip)** *(Post z-index architecture finalization)*
