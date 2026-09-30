# Airdata Design System — Foundation, Color, Typography, Spacing, Radius, Border, Elevation, Responsive Layout, Motion & Component Architecture

This package (`@airdata/design-system`) establishes the foundation architecture, token structure, finalized Light Mode Color System, finalized Typography Foundation, finalized Spacing Foundation, finalized Radius & Border Foundation, finalized Elevation / Shadow Foundation, finalized Responsive / Layout Foundation, finalized Motion Foundation, and canonical Component Architecture & Accessibility Contract for Airdata.

* **Phase 01A (Locked)**: Token Dependency Architecture, Compilation Engine, and Multi-Product Theming Contracts.
* **Phase 01B (Locked)**: Light Mode Color Foundation (Reviewed, Rationalized, and Approved).
* **Phase 01C (Locked)**: Typography Foundation (Reviewed, Rationalized, and Approved).
* **Phase 01D (Locked)**: Spacing Foundation (Reviewed, Rationalized, and Approved).
* **Phase 01E (Locked)**: Radius + Border Foundation (Reviewed, Rationalized, and Approved).
* **Phase 01F (Locked)**: Elevation / Shadow Foundation (Reviewed, Rationalized, and Approved).
* **Phase 01G (Locked)**: Responsive / Layout Foundation (Reviewed, Rationalized, and Approved).
* **Phase 01H (Locked)**: Motion Foundation (Reviewed, Rationalized, and Approved).
* **Phase 02A (Proposed / Approved)**: Component Architecture & Accessibility Contract (Detailed in [docs/component-foundation.md](file:///packages/design-system/docs/component-foundation.md)).
* **Scope Restriction**: No production UI components (Button, Input, Select, etc.), page templates, or application logic are created in this phase.

> [!IMPORTANT]
> **Status Overview (Phase 02A):**
> * **LOCKED**: Foundation Architecture (Phase 01A), Color Foundation (Phase 01B), Typography Foundation (Phase 01C), Spacing Foundation (Phase 01D), Radius + Border Foundation (Phase 01E), Elevation / Shadow Foundation (Phase 01F), Responsive / Layout Foundation (Phase 01G), and Motion Foundation (Phase 01H) remain strictly **LOCKED**.
> * **PROPOSED FOR APPROVAL (Phase 02A)**: The canonical Component Token Naming Grammar, Component Anatomy Principles, Orthogonal State Model (6 axes), Native HTML Semantics First, Accessible Name/Description Contracts, Shared Focus-Visible Geometry (2px solid / 2px offset), Target-Size Strategy (24px floor / 44px preferred), Size Vocabulary (`sm`, `md`, `lg`), Component API Principles, and Documentation/QA Checklists are proposed for review and approval.
> * **PROVISIONAL**: Stacking order / z-index architecture and Dark Mode remain strictly **PROVISIONAL**. Component tokens and production UI components remain future phases.

---

## 1. Token Dependency Architecture & Resolution Flow

The token hierarchy is strictly unidirectional:

```
PRIMITIVES (Tier 1)
Raw values only (no token references).
Example: brand.airdata.green (#16610E), color.neutral.900 (#0F172A), space.16 (1rem)
       ↓
THEME / BRAND ROLES (Tier 2)
Product identity mapping binding brand colors onto functional brand slots.
Example: theme.brand.primary, theme.brand.primaryHover, theme.brand.onPrimary, theme.brand.focus
       ↓
SEMANTIC TOKENS (Tier 3)
UI purpose, roles, and functional meaning.
Consumes Primitives or Theme Brand Roles.
Example: color.action.primary.default, color.text.brand, color.border.focus, color.focus.ring
       ↓
COMPONENT TOKENS (Tier 4 — Future Phase Only)
Scoped component parameters consuming semantic tokens.
Example: button.primary.background, input.border.default
```

### Dependency Validation & Anti-Cycle Guarantee
* **Unidirectional flow**: Primitives $\rightarrow$ Theme Brand Roles $\rightarrow$ Semantic Tokens $\rightarrow$ Component Tokens.
* **No circular references**: References resolve in one direction only. Primitives cannot reference anything. Theme roles may reference only Primitives. Semantic tokens may reference Primitives or Theme Roles. The compilation script validates this Directed Acyclic Graph (DAG) on every build.

> [!NOTE]
> **Domain-Specific Layering Principle:**
> The Design System architecture defines structural responsibility layers, but every token domain does not need a meaningless pass-through token in every tier. Semantic layers must exist only when they add genuine functional meaning (e.g. Colors and Typography). For Radius and Elevation, the approved architecture flows directly from Primitives $\rightarrow$ Theme Contracts $\rightarrow$ Future Component Tokens, eliminating redundant semantic pass-through aliases.

---

## 2. Color Foundation (Phase 01B — Approved)

### 2.1 Approved Neutral Scale (0–950)
The approved neutral palette is normalized to exactly 12 steps (`0` to `950`). It is built upon a high-legibility slate scale that provides clean contrast without a chromatic or brand tint, ensuring visual harmony across future product themes.

*(Note: `color.neutral.1000` was evaluated, confirmed unused, and removed to avoid expanding the neutral scale merely to include pure black).*

| Step | Hex | Role / Recommended Usage | Contrast on White |
|---|---|---|---|
| `0` | `#FFFFFF` | Primary surface, modal backgrounds, high-contrast inverse text | 1.00:1 |
| `50` | `#F8FAFC` | App canvas background behind cards | 1.05:1 |
| `100` | `#F1F5F9` | Subtle containers, sunken panels, secondary buttons, disabled fill | 1.10:1 |
| `200` | `#E2E8F0` | Default borders, subtle dividers, disabled borders | 1.23:1 |
| `300` | `#CBD5E1` | Secondary action borders, emphasized panel borders | 1.48:1 |
| `400` | `#94A3B8` | Disabled text, placeholder text, form input default border | 2.56:1 |
| `500` | `#64748B` | Tertiary / muted helper text (WCAG AA compliant: 4.76:1) | 4.76:1 |
| `600` | `#475569` | Secondary body text, table row labels (WCAG AAA compliant: 7.58:1) | 7.58:1 |
| `700` | `#334155` | Emphasized secondary labels, ghost button text | 10.35:1 |
| `800` | `#1E293B` | High-emphasis headings, secondary button text | 14.63:1 |
| `900` | `#0F172A` | Primary body copy, main page headlines (WCAG AAA: 17.85:1) | 17.85:1 |
| `950` | `#020617` | Deepest dark neutral, dark canvas regions | 20.17:1 |

---

### 2.2 Alpha Primitives & Scrim
* `color.alpha.neutral-900-50` (`rgba(15, 23, 42, 0.5)`): Accurate primitive representation of `neutral.900` (`#0F172A`) at 50% opacity, providing the backing value for `color.overlay.scrim`.
*(Note: `alpha.white-50` was evaluated, confirmed unused by any architectural requirement, and removed).*

---

### 2.3 Airdata Corporate Green & UI Support Palette
* **Corporate Source**: `#16610E` (`brand.airdata.green`).
* **Contrast**: At `#16610E`, white text (`theme.brand.onPrimary = #FFFFFF`) achieves a **7.64:1 contrast ratio**, exceeding the WCAG AAA requirement of 7.0:1.
* **UI Support Shades**: Dedicated support shades are defined under `brand.airdata` for hover, active, and subtle backgrounds. These are utility shades and **not** new corporate brand colors:
  * `green-50` (`#E8F5E5`): Tinted background (6.77:1 contrast with `#16610E` text).
  * `green-300` (`#77C265`): Light brand border.
  * `green-700` (`#16610E`): Approved corporate core shade.
  * `green-800` (`#10470A`): Primary hover state (10.89:1 on white).
  * `green-900` (`#0A2E06`): Primary active/pressed state (14.93:1 on white).

> [!IMPORTANT]
> **Brand Isolation Rule:**
> `#16610E` is **NOT** globally assigned as the default action color. Only the Airdata theme (`[data-theme="airdata"]`) maps its primary brand role to this green. The core design system remains product-neutral.

---

### 2.4 Theme Brand Roles (Independent Focus Role)
The theme contract exposes 7 functional brand roles. Crucially, **`theme.brand.focus` is an INDEPENDENT accessibility role** and must **not** be automatically assumed to equal `theme.brand.primary`:

| Role Token | Airdata Mapping | Core Neutral Mapping | Description |
|---|---|---|---|
| `theme.brand.primary` | `{brand.airdata.green}` (`#16610E`) | `{color.neutral.900}` (`#0F172A`) | Primary interactive action fill and brand anchor |
| `theme.brand.primaryHover` | `{brand.airdata.green-800}` (`#10470A`) | `{color.neutral.800}` (`#1E293B`) | Darker hover fill for primary action |
| `theme.brand.primaryActive` | `{brand.airdata.green-900}` (`#0A2E06`) | `{color.neutral.950}` (`#020617`) | Deepest pressed state for primary action |
| `theme.brand.primarySubtle` | `{brand.airdata.green-50}` (`#E8F5E5`) | `{color.neutral.100}` (`#F1F5F9`) | Soft brand tint for selection and badge backgrounds |
| `theme.brand.primaryBorder` | `{brand.airdata.green-300}` (`#77C265`) | `{color.neutral.300}` (`#CBD5E1`) | Subtle brand border for cards and badges |
| `theme.brand.onPrimary` | `{color.neutral.0}` (`#FFFFFF`) | `{color.neutral.0}` (`#FFFFFF`) | High-contrast text rendered on primary brand fill |
| `theme.brand.focus` | `{brand.airdata.green}` (`#16610E`) | `{color.neutral.900}` (`#0F172A`) | **Independent role**: Primary keyboard focus indicator |

*In the Airdata theme, `theme.brand.focus = #16610E` is maintained because it is evaluated and proven to achieve 7.64:1 AAA contrast against white and light neutral surfaces. Future product themes are explicitly free to map `primary` to one color and `focus` to a different accessible color without affecting component architecture.*

---

### 2.5 Semantic Text Roles

| Semantic Token | Source Primitive | Description & Accessibility |
|---|---|---|
| `color.text.primary` | `{color.neutral.900}` | Main body copy and page titles (17.85:1 contrast on white — WCAG AAA) |
| `color.text.secondary` | `{color.neutral.600}` | Supporting text, secondary labels, metadata (7.58:1 on white — WCAG AAA) |
| `color.text.tertiary` | `{color.neutral.500}` | Muted helper text, hints, minor timestamps (4.76:1 on white — WCAG AA) |
| `color.text.disabled` | `{color.neutral.400}` | Disabled/inactive text (2.56:1, exempt from WCAG AA, distinguishable) |
| `color.text.inverse` | `{color.neutral.0}` | High-contrast white text on dark/brand surfaces |
| `color.text.brand` | `{theme.brand.primary}` | Text rendered in the active brand primary color (7.64:1 in Airdata) |
| `color.text.onBrand` | `{theme.brand.onPrimary}` | Text placed directly on solid brand surfaces (`#FFFFFF`) |
| `color.text.success` | `{color.emerald.800}` | Accessible success text for inline alerts (7.29:1 on subtle, 7.94:1 on white) |
| `color.text.warning` | `{color.amber.800}` | Accessible warning text for alerts (6.84:1 on subtle, 7.37:1 on white) |
| `color.text.error` | `{color.rose.800}` | Accessible error text for validation and critical alerts (7.30:1 on subtle) |
| `color.text.info` | `{color.sky.800}` | Accessible info text for announcements (7.09:1 on subtle, 7.76:1 on white) |

---

### 2.6 Background vs. Surface Distinction

To avoid visual flattening and inconsistent layering across enterprise applications, a strict distinction is enforced between macro page areas and micro component containers:

* **BACKGROUND (`color.background.*`)**: Large foundational areas representing the app canvas, full-bleed page sections, or structural application shells:
  * `color.background.canvas`: App background canvas (`#F8FAFC`).
  * `color.background.default`: Base full-bleed page background (`#FFFFFF`).
  * `color.background.subtle`: Shaded background strips or sidebar chrome (`#F1F5F9`).
  * `color.background.muted`: Inactive or sunken background regions (`#E2E8F0`).
  * `color.background.inverse`: Dark canvas regions or tooltips (`#0F172A`).
  * `color.background.disabled`: Background for disabled structural regions (`#F1F5F9`).

* **SURFACE (`color.surface.*`)**: Component containers living *on top* of backgrounds (cards, modals, dropdowns, tables, drawers):
  * `color.surface.default`: Standard card, panel, and table row surface (`#FFFFFF`).
  * `color.surface.subtle`: Alternating table rows or list hover states (`#F8FAFC`).
  * `color.surface.raised`: Elevated floating containers paired with shadow (`#FFFFFF`).
  * `color.surface.sunken`: Inset or visually recessed regions (`#F1F5F9`).
  * `color.surface.brandSubtle`: Tinted brand container for active navigation items or badges (`theme.brand.primarySubtle`).
  * `color.surface.disabled`: Container fill for disabled panels (`#F1F5F9`).
  * `color.surface.overlay`: Floating dropdown menus, popovers, and dialogs (`#FFFFFF`).
  * `color.overlay.scrim`: Semi-transparent backdrop (`color.alpha.neutral-900-50` — `rgba(15, 23, 42, 0.5)`) behind modals and slide-overs.

---

### 2.7 Border Roles

| Semantic Token | Source Primitive | Role / Usage |
|---|---|---|
| `color.border.default` | `{color.neutral.200}` | Standard container, card, and divider outlines |
| `color.border.subtle` | `{color.neutral.100}` | Hairline rules, inner table cell dividers |
| `color.border.strong` | `{color.neutral.400}` | High-emphasis borders, active tab indicators, data grid column borders |
| `color.border.focus` | `{theme.brand.focus}` | Focused interactive element boundary |
| `color.border.disabled` | `{color.neutral.200}` | Inactive element boundary |
| `color.border.error` | `{color.rose.600}` | Form field invalid validation state outline |

---

### 2.8 Action & Interaction Roles

* **Primary Action**: Consumes `theme.brand.*`.
  * `color.action.primary.default`: `{theme.brand.primary}`
  * `color.action.primary.hover`: `{theme.brand.primaryHover}`
  * `color.action.primary.active`: `{theme.brand.primaryActive}`
  * `color.action.primary.text`: `{theme.brand.onPrimary}`
  * `color.action.primary.subtle`: `{theme.brand.primarySubtle}`
  * `color.action.primary.disabled`: `{color.neutral.100}`

* **Secondary Action**: Brand-neutral, maintaining clear hierarchy:
  * `color.action.secondary.default`: `{color.neutral.100}`
  * `color.action.secondary.hover`: `{color.neutral.200}`
  * `color.action.secondary.active`: `{color.neutral.300}`
  * `color.action.secondary.text`: `{color.neutral.800}`
  * `color.action.secondary.border`: `{color.neutral.300}`
  * `color.action.secondary.disabled`: `{color.neutral.100}`

* **Ghost Action**:
  * `color.action.ghost.hover`: `{color.neutral.100}`
  * `color.action.ghost.active`: `{color.neutral.200}`
  * `color.action.ghost.text`: `{color.neutral.700}`
  * `color.action.ghost.disabled`: `{color.neutral.400}`

* **Destructive Action**: Completely independent of brand colors, utilizing the semantic Rose family:
  * `color.action.destructive.default`: `{color.rose.600}` (`#E11D48`)
  * `color.action.destructive.hover`: `{color.rose.700}` (`#BE123C`)
  * `color.action.destructive.active`: `{color.rose.800}` (`#9F1239`)
  * `color.action.destructive.subtle`: `{color.rose.50}` (`#FFF1F2`)
  * `color.action.destructive.text`: `{color.neutral.0}` (`#FFFFFF` — 4.70:1 contrast)
  * `color.action.destructive.border`: `{color.rose.200}` (`#FECDD3`)
  * `color.action.destructive.disabled`: `{color.neutral.100}`

---

### 2.9 Feedback Semantic Roles

| Family | Default (Icon/Indicator) | Subtle (Alert/Toast Background) | Text (Accessible Copy) | Border |
|---|---|---|---|---|
| **Success** | `color.emerald.600` (`#059669`) | `color.emerald.50` (`#ECFDF5`) | `color.emerald.800` (`#065F46`) | `color.emerald.200` (`#A7F3D0`) |
| **Warning** | `color.amber.500` (`#F59E0B`) | `color.amber.50` (`#FFFBEB`) | `color.amber.800` (`#92400E`) | `color.amber.200` (`#FDE68A`) |
| **Error** | `color.rose.600` (`#E11D48`) | `color.rose.50` (`#FFF1F2`) | `color.rose.800` (`#9F1239`) | `color.rose.200` (`#FECDD3`) |
| **Info** | `color.sky.600` (`#0284C7`) | `color.sky.50` (`#F0F9FF`) | `color.sky.800` (`#075985`) | `color.sky.200` (`#BAE6FD`) |

---

### 2.10 Focus Strategy & Decision
Keyboard focus is an accessibility imperative, not a decorative brand element.
* **Independent Role**: `theme.brand.focus` is decoupled from `theme.brand.primary`.
* **The Problem**: A single focus color mapped to `theme.brand.primary` works well on white (7.64:1 for Airdata green), but becomes completely invisible when focusing an element situated on a brand-colored background (1:1 contrast).
* **The Architectural Decision**: A dual-token focus pattern is implemented:
  * `color.focus.ring`: Set to `{theme.brand.focus}`.
  * `color.focus.ringOffset`: `{color.neutral.0}` (`#FFFFFF`) — Creates a 2px high-contrast gap separating the element outline from the ring.
  * `color.focus.ringInverse`: `{color.neutral.0}` (`#FFFFFF`) — Focus indicator for buttons or links situated on top of solid brand-colored or dark surfaces (yielding 7.64:1 contrast against Airdata green).
* This guarantees compliant focus visibility across all surface variations.

---

### 2.11 Disabled States Strategy
Disabled states are defined using **concrete semantic color tokens rather than dynamic CSS opacity**. Dynamic opacity filters cause unwanted color bleeding and unreadable contrast when elements overlap complex backgrounds.
* `color.text.disabled`: `{color.neutral.400}` (`#94A3B8`)
* `color.background.disabled` / `color.surface.disabled`: `{color.neutral.100}` (`#F1F5F9`)
* `color.border.disabled`: `{color.neutral.200}` (`#E2E8F0`)
* `color.action.disabled.bg`: `{color.neutral.100}`
* `color.action.disabled.text`: `{color.neutral.400}`
* `color.action.disabled.border`: `{color.neutral.200}`

---

## 3. Accessibility & Contrast Verification (Light Mode)

All primary, secondary, tertiary, feedback, and interactive pairs meet or exceed **WCAG 2.1 AA** requirements:

| Foreground Token | Background Surface | Contrast Ratio | WCAG AA Normal (4.5:1) | WCAG AA Large/UI (3:1) |
|---|---|---|---|---|
| `color.text.primary` (`#0F172A`) | `color.surface.default` (`#FFFFFF`) | **17.85:1** | PASS (AAA) | PASS |
| `color.text.primary` (`#0F172A`) | `color.background.canvas` (`#F8FAFC`) | **17.06:1** | PASS (AAA) | PASS |
| `color.text.secondary` (`#475569`) | `color.surface.default` (`#FFFFFF`) | **7.58:1** | PASS (AAA) | PASS |
| `color.text.secondary` (`#475569`) | `color.background.canvas` (`#F8FAFC`) | **7.24:1** | PASS (AAA) | PASS |
| `color.text.tertiary` (`#64748B`) | `color.surface.default` (`#FFFFFF`) | **4.76:1** | PASS (AA) | PASS |
| `color.text.brand` (`#16610E`) | `color.surface.default` (`#FFFFFF`) | **7.64:1** | PASS (AAA) | PASS |
| `theme.brand.onPrimary` (`#FFFFFF`) | `theme.brand.primary` (`#16610E`) | **7.64:1** | PASS (AAA) | PASS |
| `color.text.inverse` (`#FFFFFF`) | `color.background.inverse` (`#0F172A`) | **17.85:1** | PASS (AAA) | PASS |
| `color.text.success` (`#065F46`) | `color.feedback.success.subtle` (`#ECFDF5`) | **7.29:1** | PASS (AAA) | PASS |
| `color.text.warning` (`#92400E`) | `color.feedback.warning.subtle` (`#FFFBEB`) | **6.84:1** | PASS (AA) | PASS |
| `color.text.error` (`#9F1239`) | `color.feedback.error.subtle` (`#FFF1F2`) | **7.30:1** | PASS (AAA) | PASS |
| `color.text.info` (`#075985`) | `color.feedback.info.subtle` (`#F0F9FF`) | **7.09:1** | PASS (AAA) | PASS |
| `color.action.destructive.text` (`#FFFFFF`) | `color.action.destructive.default` (`#E11D48`) | **4.70:1** | PASS (AA) | PASS |
| `color.text.disabled` (`#94A3B8`)* | `color.surface.default` (`#FFFFFF`) | 2.56:1 | *Exempt* | *Exempt* |

*Note on Disabled Text*: WCAG 2.1 SC 1.4.3 specifically exempts text that is part of an inactive user interface component. `color.text.disabled` is intentionally calibrated to 2.56:1 to clearly indicate non-interactivity while remaining legible.

---

---

## 4. Typography Foundation (Phase 01C — Approved)

The Typography Foundation provides a production-grade, multi-product typographic system engineered for enterprise dashboards, dense data tables, responsive web, consumer applications, and native mobile interfaces.

### 4.1 Corporate Font Strategy & Multi-Product Theme Architecture
* **Corporate Default Typeface**: **`Segoe UI`** is the approved first-choice sans-serif typeface across all Airdata products.
* **Licensing & System Font Guarantee**: Segoe UI is consumed strictly as a native system font. The design system:
  * Does **NOT** bundle Segoe UI font files or binaries.
  * Does **NOT** define proprietary `@font-face` rules pointing to local assets.
  * Employs clean, zero-runtime system font fallback matching.
* **Approved Sans-Serif Stack**:
  ```css
  "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", Arial, sans-serif
  ```
  * Windows: Native `Segoe UI`.
  * macOS / iOS: Native `San Francisco` (`-apple-system, BlinkMacSystemFont`).
  * Android / ChromeOS: Native `Roboto`.
  * Linux / Legacy: `Helvetica Neue`, `Arial`, `sans-serif`.
* **Monospace Stack**:
  ```css
  'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace
  ```
  Designated for code snippets, JSON payloads, technical metrics, and debug logs.
* **Multi-Product Typography Theme Contract**:
  Typography strictly adheres to the locked unidirectional dependency model:
  ```
  PRIMITIVES (font.family.sans, font.family.mono)
         ↓
  THEME ROLES (theme.typography.family.sans, theme.typography.family.mono)
         ↓
  SEMANTIC TOKENS (text.body.md, text.heading.lg, text.label.md, etc.)
         ↓
  COMPONENT TOKENS (future phase)
  ```
  * In the Core (`core`) and Airdata (`airdata`) themes, the theme role contracts are mapped:
    * `theme.typography.family.sans` $\rightarrow$ `{font.family.sans}` (resolving to the approved Segoe UI stack)
    * `theme.typography.family.mono` $\rightarrow$ `{font.family.mono}` (resolving to the approved monospace stack)
  * All semantic typography tokens consume `{theme.typography.family.sans}` (or `{theme.typography.family.mono}`).
  * **Future Multi-Product Extensibility**: If a future product or sub-brand (e.g. Product X) requires an alternate font family, it overrides `theme.typography.family.sans` at the Theme Role layer. Semantic typography tokens and future UI components remain completely unchanged.

---

### 4.2 Approved Font Weights
To maintain visual clarity, minimize font loading overhead, and eliminate unreadable thin strokes, exactly four functional weights are approved:

| Token | Weight Value | Functional Role |
|---|---|---|
| `font.weight.regular` | `400` | Standard body copy, descriptions, captions, code, and helper text |
| `font.weight.medium` | `500` | Form labels, default button labels, table headers, compact badges |
| `font.weight.semibold` | `600` | Section headers, card titles, modal headers, widget titles |
| `font.weight.bold` | `700` | Primary page headlines, display hero titles, prominent KPI numbers |

*(Light/Thin 300 and Black 900 are deliberately excluded to ensure robust legibility in data-dense product UI).*

---

### 4.3 Approved Primitive Font Size Scale
The size scale is calibrated for visual hierarchy, readability, comfortable scale progression, and real product UI requirements in scalable `rem` units (rooted at the 16px user-agent base). *(Note: Spacing/Layout Foundation is not yet reviewed; typography scale values are justified by content readability, scanning hierarchy, and UI utility rather than an assumed spatial grid)*:

| Token | Rem | Px Equiv | Primary Scale Usage |
|---|---|---|---|
| `font.size.xs` | `0.75rem` | 12px | Captions, timestamps, compact status tags, metadata |
| `font.size.sm` | `0.875rem` | 14px | Dense table cells, secondary text, standard form labels, code |
| `font.size.md` | `1rem` | 16px | **Default body baseline**, prominent inputs, primary buttons, compact section titles |
| `font.size.lg` | `1.125rem` | 18px | Lead paragraphs, emphasized callouts, subheadings |
| `font.size.xl` | `1.25rem` | 20px | Sub-section headers, card group titles, panel headers |
| `font.size.2xl` | `1.5rem` | 24px | Major section titles, modal dialog titles, drawer headers |
| `font.size.3xl` | `2rem` | 32px | Primary page headlines, main dashboard view titles |
| `font.size.4xl` | `2.5rem` | 40px | Large dashboard KPI summary numbers, marketing titles |
| `font.size.5xl` | `3rem` | 48px | Display hero headlines, high-impact splash numbers |

---

### 4.4 Approved Primitive Line-Height Scale
Line-heights are defined as unitless proportional multipliers to ensure reliable cross-platform vertical rhythm and user zoom scaling:

| Token | Multiplier | Usage Guidance | Vietnamese Diacritic Policy |
|---|---|---|---|
| `font.lineHeight.tight` | `1.25` | Large display titles, page headings, and compact single-line buttons/labels. | Provides leading clearance preventing stacked accent collision |
| `font.lineHeight.snug` | `1.375` | Section headings, form field labels, and multiline card titles. | Generous breathing room for ascenders/descenders |
| `font.lineHeight.normal` | `1.5` | **Default for body copy**, captions, and monospace code. | Standard scanning rhythm for multiline paragraphs |
| `font.lineHeight.relaxed` | `1.625` | Lead paragraphs, editorial documentation, long-form articles. | Maximum comfort for continuous prose |

*(Note: `font.lineHeight.none = 1.0` was evaluated and removed from typography primitives; non-text graphic alignment is outside typography foundation scope, and unit line-height is unsafe for text copy with diacritics).*

---

### 4.5 Letter-Spacing Scale & Rules
Letter-spacing is applied conservatively to protect glyph legibility, avoid unnatural word spacing in Vietnamese, and support accessibility:

| Token | Tracking | Usage Guidance |
|---|---|---|
| `font.letterSpacing.tight` | `-0.01em` | Large display and primary page headings ($\ge 32\text{px}$) to tighten optical density without crowding diacritics |
| `font.letterSpacing.normal` | `0em` | **Universal default**: All body text, form labels, buttons, captions, small headings, and code |

*(Note: `font.letterSpacing.wide` was evaluated and removed; uppercase badge/tag treatment has not been approved and will be evaluated during component/content phases).*

* **No Global Uppercase Requirement**: The design system does **NOT** prescribe `text-transform: uppercase` globally for buttons or labels. Sentence case remains standard for real product UI.

---

### 4.6 Final Semantic Typography Hierarchy (13 Approved Roles)

Every semantic role defines exactly five typographic attributes (`fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `fontFamily`) with **zero color properties**:

| Semantic Role | Size | Weight | Line Height | Letter Spacing | Font Family (Theme Role) | Intended Product Usage |
|---|---|---|---|---|---|---|
| `text.display.lg` | `3rem` (48px) | `700` (Bold) | `1.25` (Tight) | `-0.01em` (Tight) | `{theme.typography.family.sans}` | Hero banners, marketing splash headlines, large dashboard KPI counters |
| `text.heading.xl` | `2rem` (32px) | `700` (Bold) | `1.25` (Tight) | `-0.01em` (Tight) | `{theme.typography.family.sans}` | Primary page headlines (visual H1 level), main view headers |
| `text.heading.lg` | `1.5rem` (24px) | `600` (Semibold) | `1.375` (Snug) | `0em` (Normal) | `{theme.typography.family.sans}` | Major section headers (visual H2 level), modal dialog titles, drawer headers |
| `text.heading.md` | `1.25rem` (20px) | `600` (Semibold) | `1.375` (Snug) | `0em` (Normal) | `{theme.typography.family.sans}` | Sub-section titles (visual H3 level), card group headers, settings panel headers |
| `text.heading.sm` | `1rem` (16px) | `600` (Semibold) | `1.375` (Snug) | `0em` (Normal) | `{theme.typography.family.sans}` | Card headers (visual H4 level), widget headers, table section titles |
| `text.body.lg` | `1.125rem` (18px) | `400` (Regular) | `1.625` (Relaxed) | `0em` (Normal) | `{theme.typography.family.sans}` | Lead body copy, introductory paragraphs, article subheadings |
| `text.body.md` | `1rem` (16px) | `400` (Regular) | `1.5` (Normal) | `0em` (Normal) | `{theme.typography.family.sans}` | **Default product body copy baseline**, form descriptions, dialog text |
| `text.body.sm` | `0.875rem` (14px) | `400` (Regular) | `1.5` (Normal) | `0em` (Normal) | `{theme.typography.family.sans}` | Secondary copy, dense enterprise table cells, supporting help text |
| `text.label.lg` | `1rem` (16px) | `500` (Medium) | `1.25` (Tight) | `0em` (Normal) | `{theme.typography.family.sans}` | Prominent action buttons, large form field labels, top navigation items |
| `text.label.md` | `0.875rem` (14px) | `500` (Medium) | `1.25` (Tight) | `0em` (Normal) | `{theme.typography.family.sans}` | **Default button labels**, standard input field labels, tab titles, table column headers |
| `text.label.sm` | `0.75rem` (12px) | `500` (Medium) | `1.25` (Tight) | `0em` (Normal) | `{theme.typography.family.sans}` | Compact status badges, chips, tags, micro-indicators |
| `text.caption` | `0.75rem` (12px) | `400` (Regular) | `1.5` (Normal) | `0em` (Normal) | `{theme.typography.family.sans}` | Timestamps, metadata, footnotes, compact form hint messages |
| `text.code` | `0.875rem` (14px) | `400` (Regular) | `1.5` (Normal) | `0em` (Normal) | `{theme.typography.family.mono}` | Monospace code blocks, inline code, API keys, JSON data, technical metrics |

#### 4.6.1 Decoupling Visual Heading Roles from HTML Semantics
Semantic typography tokens (`text.heading.xl`, `text.heading.lg`, `text.heading.md`, `text.heading.sm`) represent **visual design hierarchy**, **not** document outline semantics.
* **HTML Heading Levels (`<h1>`–`<h6>`)**: Represent content document structure, accessibility landmarks, and assistive technology outlines.
* **Typography Tokens (`text.heading.*`)**: Represent visual scale, weight, and optical importance.
* **Non-Coupling Principle**: HTML semantic level and visual typography role are **not hard-coupled**. For example, an `<h2>` element in a major dashboard overview may legitimately apply `text.heading.xl` if the visual hierarchy requires prominence. Conversely, a modal title that uses `<h1>` or `<h2>` for accessibility may apply `text.heading.lg` or `text.heading.md` to fit the container density.

---

### 4.7 Body Text Baseline & Density Boundaries
* **Standard Body Baseline**: **`16px` (`text.body.md`)** is the mandatory default body copy baseline across all Airdata web and mobile products.
* **Dense Enterprise Contexts**: **`14px` (`text.body.sm`)** is explicitly approved for high-density enterprise tables, complex data grids, compact sidebar items, and secondary supporting descriptions.
* **12px Boundary Rule**: **`12px` (`text.caption`, `text.label.sm`) is strictly prohibited for general body copy**. 12px is restricted to metadata, timestamps, compact status chips, and fine-print footnotes.

---

### 4.8 Web + Mobile Cross-Platform Strategy
* **Unified Semantic Model**: Desktop, responsive web, mobile web, and mobile native applications share the exact same 13 semantic typography roles.
* **No Premature Namespace Duplication**: We do **not** maintain duplicate mobile token sets (e.g. `--ds-mobile-text-*`). A 16px body copy (`text.body.md`) and 14px label (`text.label.md`) represent the ideal touch-target readability on mobile viewports (aligning with Apple HIG 17pt body and Material Design 16sp body).
* **Responsive Layout Adaptation**: Adaptation of large display headings (`display.lg` or `heading.xl`) on narrow viewports is handled at the template/page layout level (e.g. selecting `heading.lg` or `heading.md` for mobile screen titles).

---

### 4.9 Vietnamese Language Considerations & Validation Scope
Vietnamese features complex stacked diacritics (*dấu hai tầng*), combining base vowels with circumflex/breve/horn accents and tonal marks (e.g. `ẩ`, `ẫ`, `ệ`, `ỗ`, `ử`, `ữ`, `ứ`).

#### Token Policy & Audit Scope:
1. **Safe Line-Height Policy**: Eliminating `lineHeight.none` (1.0) and enforcing a minimum line-height of `1.25` (`tight`) on labels and `1.375` (`snug`) / `1.5` (`normal`) on headings and body ensures that token definitions do not prescribe dangerously tight vertical boxes known to clip diacritics.
2. **Character Set Coverage Audit**: Automated checks verify Unicode precomposed character coverage across the required sample strings:
   * **Heading**: *"Quản lý dữ liệu và hành trình thông minh"*
   * **Body**: *"Hệ thống giúp doanh nghiệp quản lý dữ liệu hiệu quả, rõ ràng và nhất quán."*
   * **Label**: *"Người phụ trách"*
   * **Error**: *"Thông tin chưa hợp lệ. Vui lòng kiểm tra và thử lại."*
   * **Vowel Set**: `Ă Â Ê Ô Ơ Ư Đ ă â ê ô ơ ư đ`
3. **Visual Verification Boundary**: Automated token checks validate Unicode coverage, token structure, and safe line-height policy. They do **NOT** constitute mathematical proof of physical glyph clearance under all browser rendering engines. **Final visual rendering, exact glyph clearances, and cross-platform font rasterization must be verified during browser/component QA, Figma library validation, and representative operating systems (Windows, macOS, iOS, Android).**

---

### 4.10 Accessibility & Readability Governance
* **Scalable Relative Units**: All font sizes and line heights are expressed in scalable `rem` units (or unitless line-height multipliers) rooted at the user agent's default 16px font size, fully supporting browser accessibility zoom up to 200% without layout breakage.
* **No Fixed-Height Dependencies**: Typography guidelines prohibit hardcoded fixed pixel heights on text containers. All text components must allow flexible content auto-flow.
* **Weight Contrast**: Regular (400) body copy maintains high stroke definition against light backgrounds; Semibold (600) and Bold (700) ensure clear visual hierarchy.

---

### 4.11 Numeric & Data-Heavy UI Recommendation
* **No Separate Numeric Typeface**: Airdata products use the corporate `Segoe UI` system stack for numeric metrics.
* **Tabular Numeral Capability**: For data tables, financial figures, timers, analytics dashboards, and aligned numeric columns, the design system recommends:
  ```css
  font-variant-numeric: tabular-nums;
  /* OpenType feature equivalent: */
  font-feature-settings: "tnum";
  ```
  This is a CSS style/behavior capability applied to tabular elements, rather than a separate font family or global typography default.
* **Monospace Code Role**: For API hashes, UUIDs, server logs, and code, `text.code` (`theme.typography.family.mono`) provides fixed-pitch monospace alignment.

---

### 4.12 Strict Separation of Typography and Color
Typography tokens specify font metrics only (`fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`). They contain **zero color values**. Text colors are exclusively applied via approved Phase 01B semantic color tokens (`color.text.primary`, `color.text.secondary`, `color.text.tertiary`, `color.text.brand`, `color.text.error`, etc.).

---

## 5. Spacing Foundation (Phase 01D — Approved)

The Spacing Foundation establishes a disciplined, production-grade spatial system engineered across enterprise web applications, desktop software, responsive web, mobile web, native mobile apps, dense data dashboards, and forms.

### 5.1 Base Spacing Philosophy & 4px Baseline Rhythm
* **Primary Spacing Rhythm (4px)**: The 4px baseline rhythm is evaluated and confirmed as the foundational rhythm for the design system.
* **Restricted Optical Exception (2px)**: A single sub-rhythm token (`space.2`) is provided strictly for micro optical adjustments (see Section 5.6).
* **Structural Spacing Follows 4px**: All standard structural spacing values (`space.4` through `space.96`) follow the 4px progression ($N \times 4\text{px}$).
* **Clarification Regarding 8px Layouts**:
  * Some common larger layout values (e.g. 8, 16, 24, 32, 48, 64, 80, 96) align naturally with 8px-based layout patterns.
  * However, the spacing scale is **not** constrained to an 8px-only grid. Approved values such as `12px` (`space.12`), `20px` (`space.20`), and `40px` (`space.40`) follow the 4px rhythm perfectly ($12 = 3 \times 4$, $20 = 5 \times 4$, $40 = 10 \times 4$) and are essential for enterprise form controls, card spacing, and compact dashboards. They are not removed to satisfy an artificial 8px grid restriction.
* **Rationalization & Justification**:
  * **Enterprise Data Density**: Complex data tables, compact controls, and dense tree views require 4px and 8px precision. An 8px-only minimum step creates bloated controls that reduce vertical information density.
  * **Mobile Precision**: 4px micro-steps allow compact action sheets, tight badge padding, and mobile control alignment without sacrificing ergonomic usability.
  * **Scalable Division with 16px Root**: Scaled in `rem` assuming a standard 16px root, standard increments resolve cleanly without repeating decimal rounding (`0.25rem = 4px`, `0.5rem = 8px`, `0.75rem = 12px`, `1rem = 16px`, `1.25rem = 20px`, `1.5rem = 24px`, etc.).
* **Elimination of Non-Grid Values**: Provisional Phase 01A steps such as `6px` (`space.1-5`) and `10px` (`space.2-5`) broke the 4px rhythm, created designer indecision, and proliferated arbitrary visual variances. They have been **strictly eliminated**.

---

### 5.2 Approved Primitive Spacing Scale (14 Canonical Tokens)

The approved primitive spacing scale provides exactly 14 deliberate values spanning from an explicit zero reset up to 96px:

| Token | Rem Value | Pixel Equivalent | Intended Usage Range |
|---|---|---|---|
| `space.0` | `0rem` | 0px | State resets, border collapse, removing default margins/paddings |
| `space.2` | `0.125rem` | 2px | **Restricted Optical Exception**: Hairline alignment, tiny icon-text nudge, badge dot offset |
| `space.4` | `0.25rem` | 4px | Micro gaps, tight component internal padding, icon-to-text gap |
| `space.8` | `0.5rem` | 8px | Compact control inner padding, compact form gaps, dense table cell spacing |
| `space.12` | `0.75rem` | 12px | Medium control padding, compact card element spacing, form group gap |
| `space.16` | `1rem` | 16px | **Base layout spacing unit**, standard card padding, standard form field spacing |
| `space.20` | `1.25rem` | 20px | Comfortable component spacing, table header padding, dialog elements |
| `space.24` | `1.5rem` | 24px | Standard card/panel padding, dialog inner gap, section element separation |
| `space.32` | `2rem` | 32px | Section spacing, modal layout padding, major container separation |
| `space.40` | `2.5rem` | 40px | Major section gaps, dashboard widget separation |
| `space.48` | `3rem` | 48px | Large section dividers, page gutters, major content block spacing |
| `space.64` | `4rem` | 64px | Page layout block spacing, empty state container padding |
| `space.80` | `5rem` | 80px | Major page layout separation, generous marketing section spacing |
| `space.96` | `6rem` | 96px | **Maximum page layout breathing room**, expansive section padding |

---

### 5.3 Naming Decision & Rationale (Direct-Value Nominal Reference Naming)
* **Direct-Value Namespace (`space.0`, `space.2`, `space.4`, `space.8`...)**:
  The system uses direct nominal design-reference naming where the token number denotes its reference design dimension:
  * **Token Number**: Nominal design reference dimension (e.g. `16` in `space.16`).
  * **Figma / Design Equivalent**: Numerical design-unit value (e.g. `space/16` with a value of `16`).
  * **Web Implementation**: Scalable `rem`-based representation (e.g. `space.16 = 1rem`).
  * **Pixel Equivalents in Documentation**: Nominal pixel values calculated assuming the standard `16px` browser root (`1rem = 16px`).
* **Why Multiplier/Index Naming Was Rejected**:
  In scale-index or Tailwind-style multiplier models (e.g. `space.1 = 4px`, `space.2 = 8px`, `space.4 = 16px`):
  * A designer or developer seeing `space.4` in specs cannot tell without external mental translation whether it means "4px" or "the 4th step (16px)".
  * In Figma Variables, an index name like `space/4` mapping to `16` leads to constant specification friction and translation errors between design and code.
* **Direct-Value Naming Guarantees**:
  * In Figma: `space/16` clearly maps to 16 design units.
  * In TypeScript: `primitiveTokens['space.16'].$value` is self-documenting.
  * In CSS: `--ds-primitive-space-16: 1rem;` provides scalable sizing tied to the nominal 16 design-reference unit.
  * Zero ambiguity between step index and design dimension; zero duplicate aliases.

---

### 5.4 Direct-Value Naming vs. Rem Implementation
* **Web Implementation Uses Scalable `rem`**:
  Primitive spacing tokens in web output are intentionally implemented using scalable `rem` values (e.g. `space.16 = 1rem`, `space.8 = 0.5rem`).
* **Nominal vs. Literal Pixels**:
  * At a standard 16px browser root font size, `1rem = 16px`.
  * However, when a user changes their browser root font size or activates browser zoom for accessibility, `1rem` scales proportionally with font metrics.
  * Therefore, the design system does **not** claim: *"space.16 is always exactly 16 CSS pixels"* or *"8px is 8px everywhere"*.
  * Spacing values scale harmoniously with text to prevent container clipping, text truncation, and layout breakage under user-agent font scaling.
* **Example Mapping Model**:
  * **Token**: `space.16`
  * **Design Reference**: `16`
  * **Web Output**: `1rem`
  * **Nominal Px Equivalent at 16px Root**: `16px`
* **Implementation Stability**: The `rem` implementation is retained; the scale is **not** converted to hardcoded CSS `px` values.

---

### 5.5 Usage Guidance Per Scale Range

To ensure designers and developers can consistently choose spacing values without guessing, the 14 tokens are grouped into five clear functional ranges:

1. **Micro & Optical Range (`space.0` – `space.4`)**:
   * `space.0`: Complete reset of margins or paddings.
   * `space.2`: Restricted optical adjustments only (see Section 5.6).
   * `space.4`: Micro icon-to-label gaps, tag/chip vertical padding, indicator offsets.
2. **Compact Control Range (`space.8` – `space.12`)**:
   * `space.8`: Standard compact button/input vertical padding, dense table cell padding, tight stack gaps.
   * `space.12`: Standard button horizontal padding, compact card element gaps, form field label-to-input gaps.
3. **Component & Container Range (`space.16` – `space.24`)**:
   * `space.16`: **The universal base layout unit**. Default padding for cards, drawers, and form sections.
   * `space.20`: Comfortable table headers, card header-to-body separation, toolbar padding.
   * `space.24`: Standard desktop card padding, modal content padding, drawer gutters.
4. **Macro Section Range (`space.32` – `space.48`)**:
   * `space.32`: Gap between major dashboard widgets, spacing between form fieldsets, modal container margins.
   * `space.40`: Spacing between discrete page sections, multi-column dashboard card gutters.
   * `space.48`: Major page section dividers, container horizontal page gutters.
5. **Expansive Page Layout Range (`space.64` – `space.96`)**:
   * `space.64`: Spacing around empty states, major page hero bottom margin, expansive dashboard rows.
   * `space.80`: Separation between major structural page landmarks in wide enterprise views.
   * `space.96`: Capped maximum application layout separation and marketing container breathing room.

---

### 5.6 Restricted Optical Spacing Guidance (`space.2`)
* **Retained Value**: `space.2` (`0.125rem` / 2px) is approved strictly as an **optical micro-spacing exception**.
* **Permitted Use**:
  * Offsetting status indicator dots (e.g. online presence dot on avatar).
  * Compensating for 1px hairline border asymmetric alignment.
  * Micro optical nudges between small uppercase metadata and accompanying micro-icons.
* **Strict Prohibition**:
  * `space.2` is **strictly prohibited** for general component padding, container margins, layout gaps, or structural stack spacing.
  * Any use outside micro-alignment must be rejected in design review.

---

### 5.7 Multi-Product & Density Strategy
* **Shared Primitive Vocabulary Across Products**:
  * The primitive spacing vocabulary is shared across all Airdata products and sub-brands.
  * We avoid the absolute claim that *"spacing never changes across brands/products"*. Instead, product-specific density differences should normally be expressed through future component and layout token mappings (Tier 4).
  * A product does **not** duplicate the entire primitive spacing scale into parallel namespaces merely because it has denser or more comfortable UI.
  * If a future product demonstrates a genuine architectural need for an entirely different spatial system, that must be an explicit, documented architectural decision rather than an ad-hoc override in this phase. No product-specific spacing themes are created now.
* **Component-Level Density Resolution**:
  * Future component tokens handle density variations cleanly by selecting appropriate primitives from the shared vocabulary:
    * *Compact Table Row*: uses `space.8` padding.
    * *Comfortable Table Row*: uses `space.16` padding.
    * *Dense Control*: uses `space.4` vertical / `space.8` horizontal padding.
    * *Comfortable Control*: uses `space.8` vertical / `space.16` horizontal padding.

---

### 5.8 Cross-Platform Unit Strategy & Touch Targets
* **Platform-Neutral Spatial Vocabulary**:
  * The Design System spacing vocabulary is platform-neutral.
  * CSS `px` or `rem` values are not literal universal physical units across all platforms. Rather, platform adapters may later map the same conceptual spacing token to appropriate platform-native units.
  * **Conceptual Mapping Example**:
    * Token: `space.16`
    * Figma Reference: `16` design units
    * Web: `1rem` (at standard 16px root)
    * iOS: potentially mapped to platform-appropriate point (`pt`) values
    * Android: potentially mapped to platform-appropriate density-independent pixel (`dp`) values
  * **Boundary Note**: Native platform adapters are **not** implemented in this phase, and platform-specific conversion rules are not finalized now. The token architecture and documentation are established to be unit-neutral so they can support platform adapters later.
* **Touch Targets Are Not Spacing Tokens**:
  * **Principle**: Touch-target minimum dimensions are accessibility and component sizing requirements, **not** spacing primitives.
  * Spacing tokens describe spatial relationships between and within elements (margin, padding, gap).
  * Specific minimum interactive target sizes will be finalized during the Accessibility and Component specification phases, rather than hard-coded into the spacing foundation.
  * No touch-target dimensions are added to the primitive spacing scale.
* **Responsive Layout Adaptation**:
  * Differences in mobile layout (e.g. page gutter reducing from 32px on desktop to 16px on mobile) are handled at the layout/breakpoint container level by selecting between `space.32` and `space.16`.

---

### 5.9 Primitive vs. Semantic Spacing Decision
* **Critique of Provisional Phase 01A Semantic Tokens**:
  * Phase 01A introduced conceptual semantic tokens: `space.inset.*` (`xs`, `sm`, `md`, `lg`, `xl`) and `space.gap.*` (`xs`, `sm`, `md`, `lg`, `xl`).
  * Critical evaluation revealed that these tokens simply re-aliased primitives to t-shirt sizes without providing meaningful functional abstraction or theming variability.
  * Moreover, they introduced arbitrary inconsistencies (`inset.md` mapped to 16px while `gap.md` mapped to 12px).
* **Architectural Decision**:
  * `space.inset.*` and `space.gap.*` have been **completely removed** from `semantic/layout.json`.
  * The canonical primitive spacing scale serves as the direct spatial vocabulary for future Component Tokens (Tier 4).
  * This keeps the token graph minimal, predictable, and free of redundant abstraction layers.

---

### 5.10 Strict Rules Against Arbitrary & Negative Spacing
* **Rule Against Arbitrary Spacing**:
  * Hardcoded pixel values (e.g. 7px, 11px, 13px, 18px, 22px, 35px) and non-standard spacing classes are strictly forbidden in product code.
  * Every margin, padding, and gap must consume an approved spacing token (`space.0` through `space.96`).
* **Rule Against Negative Spacing Primitives**:
  * The design system does **not** define negative spacing primitives (e.g. `space.-4` or `--ds-primitive-space-negative-8`).
  * Negative offsets or margin pulls are exceptional implementation techniques (e.g. overlapping avatar stacks) and should be implemented via component CSS transforms or contextual negative margins using `calc(-1 * var(--ds-primitive-space-X))`. They are not part of the core token vocabulary.

---

### 5.11 Approved Spacing Tokens vs. Provisional Related Areas
* **Approved in Phase 01D (Locked)**:
  * All 14 primitive spacing tokens (`space.0` to `space.96`) are **LOCKED**.
  * Elimination of `space.inset.*` and `space.gap.*` is **LOCKED**.
* **Remaining Provisional Areas**:
  * Elevation (`elevation.*`): PROVISIONAL pending dedicated foundation phase.
  * Breakpoints (`breakpoint.*`): PROVISIONAL pending dedicated responsive layout phase.
  * Layout Grids, Column Counts, and Gutters: PROVISIONAL pending dedicated responsive layout phase.
  * Dark Mode: PROVISIONAL architecture demonstration only.
  * Components & Templates: PROVISIONAL future phases.

---

## 6. Radius + Border Foundation (Phase 01E — Approved)

The Radius + Border Foundation establishes a production-grade, multi-product geometric shape and border system engineered for enterprise applications, consumer products, responsive web, desktop software, and mobile platforms.

### 6.1 Shape & Corner Radius Philosophy
Corner radius is a primary driver of visual personality and product brand feel. Unlike spacing—which establishes structural rhythm and functional density—corner radius establishes whether an interface feels technical, crisp, and restrained (enterprise) or warm, friendly, and approachable (consumer).

In a multi-product design system:
* Radius must **not** be globally hardcoded into every future component.
* Products must be able to modulate their geometric roundness without rewriting component logic or CSS rules.
* Primitives provide raw geometric capabilities; Theme Roles provide product personality mapping; Component Tokens (future phase) map component-specific geometry.
* **Streamlined Layering**: Unlike Colors and Typography—which require an intermediate Semantic layer to express functional state and typographic hierarchy—Radius does not require a redundant semantic pass-through layer. The architecture flows directly from Primitives $\rightarrow$ Theme Radius Contract $\rightarrow$ Future Component Tokens.

### 6.2 Approved Primitive Radius Scale
The primitive scale is calibrated to the smallest useful set of values required across compact controls, cards, dialogs, sheets, and capsule chips:

| Token | Value | Functional Geometric Capability |
|---|---|---|
| `radius.0` | `0px` | Square / no curvature reset |
| `radius.2` | `2px` | Subtle / micro curvature for minimal edge softening |
| `radius.4` | `4px` | Restrained / compact curvature |
| `radius.8` | `8px` | Standard / balanced curvature |
| `radius.12` | `12px` | Moderately prominent curvature |
| `radius.16` | `16px` | Prominent / expressive curvature |
| `radius.full` | `9999px` | Maximum curvature capability (capsule on rectangles, circular on square elements) |

#### Rationale for Non-Included Values:
* `radius.6`: Not included because it represents a redundant step between `radius.4` and `radius.8` with no distinct visual or architectural purpose.
* `radius.24`: Not included in the approved shared primitive scale because the current Design System has no sufficiently distinct cross-product requirement that justifies another radius step. It may be introduced later if validated product/component needs demonstrate a real gap between `radius.16` and `radius.full`.

### 6.3 Radius Naming Rationale
* Primitives adopt **direct-value nominal naming** (`radius.0`, `radius.2`, `radius.4`, `radius.8`, `radius.12`, `radius.16`, `radius.full`), identical to the direct-value model used in the Spacing Foundation.
* T-shirt sizes (`sm`, `md`, `lg`) are explicitly avoided at Tier 1 (Primitives) because a primitive named `radius.sm` obscures the physical reference dimension and causes cognitive friction for designers and developers. T-shirt sizes belong strictly to the Theme abstraction tier.

### 6.4 Themeability & Shape Architecture
To support distinct product personalities across Airdata's portfolio:
* **Product A (Enterprise Example)**: Utilizes crisp, restrained geometry (`2px` micro, `4px` controls, `8px` containers).
* **Product B (Consumer Example)**: Utilizes soft, friendly geometry (`4px` micro, `12px` controls/cards, `16px` containers).
* To achieve this without component refactoring, the design system introduces a minimal **Theme Radius Contract** (`theme.radius.*`) at Tier 2.

### 6.5 Theme Radius Contract
The contract exposes exactly 5 functional roles defined across all theme definitions:

| Theme Role | Core (Neutral Baseline) | Airdata Corporate | Product A (Crisp Example)* | Product B (Soft Example)* | Functional Geometric Description |
|---|---|---|---|---|---|
| `theme.radius.none` | `{radius.0}` | `{radius.0}` | `{radius.0}` | `{radius.0}` | Square / no curvature |
| `theme.radius.sm` | `{radius.4}` | `{radius.4}` | `{radius.2}` | `{radius.4}` | Restrained / compact curvature |
| `theme.radius.md` | `{radius.8}` | `{radius.8}` | `{radius.4}` | `{radius.12}` | Standard product curvature |
| `theme.radius.lg` | `{radius.12}` | `{radius.12}` | `{radius.8}` | `{radius.16}` | Prominent / expressive curvature |
| `theme.radius.full` | `{radius.full}` | `{radius.full}` | `{radius.full}` | `{radius.full}` | Maximum curvature capability |

*\*Note: Product A and Product B themes are marked **EXAMPLE ONLY — NOT APPROVED PRODUCT DESIGN DECISIONS** for architecture validation.*

### 6.6 Removal of Redundant Semantic Radius Pass-Through Layer
* **Architectural Simplification**:
  * In earlier provisional exploration, a semantic radius layer (`radius.none`, `radius.sm`, `radius.md`, `radius.lg`, `radius.full`) simply mirrored `theme.radius.*` without adding functional distinction.
  * This was an unnecessary pass-through abstraction. The Design System architecture defines responsibility layers, but every token domain does not need a meaningless pass-through token in every tier. Semantic layers should exist only when they add genuine functional meaning (such as Color and Typography roles).
  * Consequently, all semantic radius aliases have been **completely removed** from the Semantic layer.
* **Approved Radius Flow**:
  $$\text{PRIMITIVE RADIUS} \longrightarrow \text{THEME RADIUS CONTRACT} \longrightarrow \text{FUTURE COMPONENT TOKENS}$$
* **Illustrative Future Component Mapping (Non-binding Examples)**:
  * When Component Foundation (Tier 4) is introduced, components will bind directly to the Theme Radius Contract:
    * `button.radius` $\rightarrow$ `{theme.radius.md}`
    * `input.radius` $\rightarrow$ `{theme.radius.md}`
    * `card.radius` $\rightarrow$ `{theme.radius.md}`
    * `dialog.radius` $\rightarrow$ `{theme.radius.lg}`
    * `badge.pill.radius` $\rightarrow$ `{theme.radius.full}`
  *(Note: Component tokens are future examples only and are not created in this phase).*

### 6.7 `radius.full` Concept vs. Web Implementation
* **Concept**: `radius.full` represents maximum/full curvature capability.
* **Web Implementation**: `9999px` (`--ds-primitive-radius-full: 9999px;`).
* **Geometric Behavior**:
  * **Rectangular elements**: Produces uniform capsule / pill curvature on opposite ends without elliptical distortion (unlike `50%` radius, which distorts non-square rectangles).
  * **Equal-width / equal-height square elements**: Produces a perfect 1:1 circular curvature (e.g. circular avatars, round action buttons).
* **Dimensional Context**: `radius.full` alone does not determine the resulting shape; element dimensions (aspect ratio) are an equal determinant of final geometry.
* **Cross-Platform Readiness**: Future native platform adapters may implement `radius.full` using the platform-appropriate maximum/capsule strategy rather than requiring literal 9999 native units.

### 6.8 Approved Primitive Border Width Scale
Border width primitives are restrained to the exact structural requirements of enterprise and consumer applications:

| Token | Value | Functional Role |
|---|---|---|
| `border.width.0` | `0px` | Explicit border reset for borderless containers, tabs, and flush table cells |
| `border.width.1` | `1px` | Standard structural border for cards, inputs, dividers, and table rows |
| `border.width.2` | `2px` | Emphasized border for active selections, highlighted cards, and focused states |

*Arbitrary widths such as `3px` and `4px` (previously a provisional callout bar width) are eliminated. Emphasized callout bars or structural accents belong to layout/component definitions.*

### 6.9 Border Style Decision
* `solid` is the universal, standard border style across production UI.
* Tokenizing `dashed`, `dotted`, or `double` is unnecessary at this stage and adds token bloat without architectural value.
* Border style is kept **out** of the token system; components use standard CSS `border-style: solid` by default. Exceptional border styles (such as a dashed drag-and-drop file upload zone) will be specified directly in component CSS.

### 6.10 Hairline (0.5px) Decision
* Universal `0.5px` border width primitives are **explicitly rejected**.
* **Technical Rationale**: In web browsers and on displays with standard DPI, `0.5px` borders cause subpixel antialiasing artifacts, optical blur, rendering inconsistencies across GPU pipelines, and partial line disappearance.
* A nominal `1px` border (`border.width.1`) renders predictably across all web browsers and displays.
* Native mobile platforms (iOS/Android) that support device-pixel hairlines will handle hairline rendering through platform adapters or native screen scale factors (`hairlineWidth`).

### 6.11 Focus Ring Boundary
* Phase 01B locked semantic focus colors (`color.focus.ring`, `color.focus.ringOffset`, `color.focus.ringInverse`).
* Phase 01E defines primitive border widths.
* **Boundary Rules**:
  * Focus-ring thickness is an Accessibility + Component rule.
  * Focus-ring thickness must **NOT** be automatically assumed to equal `border.width.2` or any other border-width primitive.
  * Exact thickness, offset, contrast area, and accessibility requirements will be finalized in the Accessibility and Component Foundation phases.

### 6.12 Cross-Platform Shape Units
Radius and border-width tokens represent shared design concepts rather than universal physical units:
* **Radius Concept**:
  * `radius.8` = nominal design reference 8.
  * Web implementation: `8px` (`--ds-primitive-radius-8: 8px;`).
  * Figma: numeric radius reference `8`.
  * Native: future platform adapters map the concept to appropriate platform units/shape APIs (e.g. `CGFloat` in points on iOS, `dp` on Android).
* **Border Width Concept**:
  * `border.width.1` = nominal design reference 1.
  * Web implementation: `1px` (`--ds-primitive-border-width-1: 1px;`).
  * Figma: numeric stroke weight reference `1`.
  * Native: future platform adapters map the concept to platform stroke APIs.
* Native platform conversion rules and adapters are not finalized or implemented in this phase.

### 6.13 Approved Values Summary
* **Approved Radius Primitives**: `radius.0`, `radius.2`, `radius.4`, `radius.8`, `radius.12`, `radius.16`, `radius.full`.
* **Approved Border Width Primitives**: `border.width.0`, `border.width.1`, `border.width.2`.
* **Approved Theme Radius Contract**: `theme.radius.none`, `theme.radius.sm`, `theme.radius.md`, `theme.radius.lg`, `theme.radius.full`.
* **Semantic Layer**: Zero semantic radius pass-through tokens (removed to prevent redundant abstraction).

### 6.14 Remaining Provisional Areas
The following areas remain **PROVISIONAL** pending their dedicated foundation phases:
* Responsive Breakpoints (`breakpoint.*`).
* Responsive Layout Grid, Columns, and Gutters.
* Motion & Animation Curves.
* Dark Mode (currently an architectural demonstration).
* Component Tokens (`button.*`, `input.*`, etc.).

---

## 7. Elevation / Shadow Foundation (Phase 01F — Approved)

The Elevation / Shadow Foundation establishes a production-grade, multi-product spatial depth and elevation system engineered for enterprise applications, responsive web, mobile platforms, dashboards, forms, overlays, and dialogs.

### 7.1 Elevation & Perceived Depth Philosophy
Elevation represents perceived visual depth and separation between interface layers along the virtual z-axis.

In the Airdata Design System, elevation is strictly functional, not decorative:
* It must **never** degenerate into a "collection of increasingly large shadows."
* Enterprise interfaces must remain calm, purposeful, and uncluttered. Unrestrained, cinematic shadows create visual fatigue and reduce data density.
* Elevation systematically answers four fundamental depth questions:
  1. *None* (`none`): No additional visual depth. Element rests flat on the base surface canvas.
  2. *Low* (`low`): Subtle separation from adjacent or base surfaces.
  3. *Medium* (`medium`): Clearly floating layer detached from surrounding content.
  4. *High* (`high`): Prominent foreground and overlay separation.
* The system enforces the **minimum number of meaningful elevation levels** needed across production applications.

---

### 7.2 Final Elevation Level Model
The Elevation Foundation adopts a disciplined 4-level conceptual hierarchy describing **DEPTH first**:

| Level | Conceptual Role | Theme Contract Token | Web Primitive Token | Depth Description | Illustrative UI Context* |
|---|---|---|---|---|---|
| **0** | `none` | `theme.elevation.none` | `shadow.0` | **No additional visual depth** (flat surface reset resting on base canvas) | Flat panels, inline sections |
| **1** | `low` | `theme.elevation.low` | `shadow.1` | **Subtle separation from adjacent/base surfaces** | Raised cards, sticky headers |
| **2** | `medium` | `theme.elevation.medium` | `shadow.2` | **Clearly floating layer** | Dropdown menus, popovers, select listboxes |
| **3** | `high` | `theme.elevation.high` | `shadow.3` | **Prominent foreground/overlay separation** | Modal dialogs, slide-over drawers |

> [!IMPORTANT]
> **\*ILLUSTRATIVE EXAMPLES ONLY — NOT APPROVED COMPONENT MAPPINGS:**
> Any references to cards, sticky headers, dropdown menus, popovers, modal dialogs, or slide-over drawers in this foundation phase are **illustrative examples only**. They do **not** represent approved component-level decisions. Actual elevation assignments will be determined during the Component Foundation phase.

#### Naming Model Rationale:
* **Primitive Layer**: Direct nominal index (`shadow.0`, `shadow.1`, `shadow.2`, `shadow.3`). This aligns with numerical progression, facilitates natural sorting, matches developer expectations for primitive scales, and provides unambiguous mapping to future platform adapters.
* **Theme Contract Layer**: Functional semantic names (`none`, `low`, `medium`, `high`). This provides human-readable altitude intent for designers, maps cleanly into Figma Effect styles, and decouples theme intention from CSS box-shadow syntax.
* **Scale Restraint**: Exactly 4 levels cover the complete spectrum of enterprise web and mobile UI. Arbitrary micro-steps (e.g. 5, 6, or 8 shadow steps) were rejected to prevent visual fragmentation and designer guesswork.

---

### 7.3 Primitive Shadow Architecture vs. Elevation Roles
The architecture maintains a strict distinction between **raw physical shadow primitives** and **conceptual elevation roles**:

$$\text{PRIMITIVE SHADOWS (Tier 1)} \longrightarrow \text{THEME ELEVATION CONTRACT (Tier 2)} \longrightarrow \text{FUTURE COMPONENT TOKENS (Tier 4)}$$

* **Primitive Shadows (`shadow.*`)**: Concrete web implementation strings containing CSS `box-shadow` values (coordinates, blurs, spreads, and alpha channels). A CSS `box-shadow` is an implementation detail of web browsers.
* **Elevation Roles (`theme.elevation.*`)**: Conceptual elevation levels expressing shared design intent across platforms.
* **Native Platform Separation**: Future native platforms (iOS, Android) do not parse CSS box-shadow strings. On iOS, `theme.elevation.medium` may map to `CALayer` shadow properties or SwiftUI `.shadow()`; on Android, it maps to `View.setElevation()` or Material elevation dp. By separating primitive web shadows from theme elevation roles, the architecture remains completely platform-agnostic.

---

### 7.4 Themeability Decision & Theme Elevation Contract
To support multiple products, sub-brands, and future themes:
* Enterprise products typically prefer crisp, restrained shadows combined with subtle borders.
* Consumer-facing products may prefer slightly softer, more diffused shadows.
* Rather than duplicating shadow primitives across products, the Design System introduces a minimal **Theme Elevation Contract** (`theme.elevation.*`) at Tier 2.
* Each theme maps the 4 conceptual roles (`none`, `low`, `medium`, `high`) to appropriate primitive shadows:

```json
{
  "theme": {
    "elevation": {
      "none": { "$value": "{shadow.0}", "$type": "boxShadow" },
      "low": { "$value": "{shadow.1}", "$type": "boxShadow" },
      "medium": { "$value": "{shadow.2}", "$type": "boxShadow" },
      "high": { "$value": "{shadow.3}", "$type": "boxShadow" }
    }
  }
}
```

This contract allows future themes or alternate brand products to modulate shadow depth without refactoring a single component.

---

### 7.5 Light Mode Shadow Definitions & Composition
Shadow primitives are engineered with professional, restrained dual-layer composition:

1. **Tight Key Shadow**: Small Y-offset, minimal blur, and subtle negative spread. Anchors the element to its surface and creates a crisp, clear edge contact.
2. **Soft Ambient Shadow**: Larger Y-offset and wider blur. Simulates natural ambient light dispersion.
3. **Negative Spread Benefit**: Applying negative spread (`-1px` to `-4px`) prevents shadow bleeding around 1px hairline borders, eliminating muddy outlines on light backgrounds.

#### Exact Light Mode Primitive Parameters:

| Token | CSS Box-Shadow Value | Layer 1 (Key Shadow) | Layer 2 (Ambient Shadow) |
|---|---|---|---|
| `shadow.0` | `none` | N/A | N/A |
| `shadow.1` | `0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)` | `0 1px 2px -1px rgba(15, 23, 42, 0.06)` | `0 1px 3px 0 rgba(15, 23, 42, 0.06)` |
| `shadow.2` | `0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)` | `0 2px 4px -2px rgba(15, 23, 42, 0.06)` | `0 6px 12px -2px rgba(15, 23, 42, 0.08)` |
| `shadow.3` | `0 16px 24px -4px rgba(15, 23, 42, 0.10), 0 4px 8px -2px rgba(15, 23, 42, 0.06)` | `0 4px 8px -2px rgba(15, 23, 42, 0.06)` | `0 16px 24px -4px rgba(15, 23, 42, 0.10)` |

#### Shadow Color Precision & Implementation Architecture:
* **Accurate Color Implementation**: The approved Light Mode shadow primitives intentionally use the RGB base corresponding to the locked `neutral.900` color (`#0F172A` $\rightarrow$ `rgb(15, 23, 42)`) with low alpha (`0.06` to `0.10`). Because the current box-shadow representation is compiled as a CSS shadow value, this embedded color is an intentional primitive implementation value rather than a live nested color-token alias.
* **Harsh Black Avoidance**: Pure pitch black (`#000000`) with high opacity creates harsh, artificial outlines. Slate neutral at controlled low alpha produces calm, organic depth harmonious with the `#F8FAFC` page canvas and `#FFFFFF` card surfaces.
* **No Uncontrolled Palette**: No separate "shadow color tokens" are introduced. Alpha channels are embedded directly into the physical primitives.

---

### 7.6 Explicit Zero-Elevation Definition (`shadow.0`)
* `shadow.0` is explicitly tokenized as `"none"` (`$type: "boxShadow"`).
* **Reset Utility**: Essential for resetting elevated cards to flat layout sections, removing default dialog drop shadows when embedded, or flattening elements on mobile viewports.
* **No Fake Shadows**: The system strictly avoids fake transparent shadows (e.g. `0 0 0 0 rgba(0,0,0,0)`). `"none"` produces valid, standards-compliant CSS reset behavior.

---

### 7.7 Removal of Premature Component Elevation Tokens
Phase 01A introduced provisional component-bound tokens:
* `elevation.card`
* `elevation.raised`
* `elevation.dropdown`
* `elevation.popover`
* `elevation.modal`

#### Critical Evaluation & Action:
1. **Premature Component Coupling**: Tokens named after components (`card`, `modal`, `dropdown`, `popover`) violate the Foundation Architecture. Foundation tokens define depth capabilities, not component styles.
2. **Redundant Distinctions**: In real-world UI, dropdowns and popovers operate at the exact same floating elevation level. Forcing separate tokens created artificial debt.
3. **Removal**: All 5 provisional component elevation tokens have been **completely removed** from `semantic/layout.json`.
4. **No Redundant Pass-Through Layer**: Mirroring the approved Spacing and Radius architectures, we do not create redundant semantic aliases (e.g. `elevation.low` simply pointing to `theme.elevation.low`). The architecture flows directly from Primitives $\rightarrow$ Theme Elevation Contract $\rightarrow$ Future Component Tokens.

---

### 7.8 Border vs. Shadow Relationship
Elevation does not mandate shadow usage:
* In modern enterprise design, visual separation is frequently achieved through:
  * **Border only**: 1px structural border (`border.width.1` + `color.border.default`) with `shadow.0`.
  * **Surface contrast only**: Muted surface background (`color.background.subtle`) without border or shadow.
  * **Border + Shadow combination**: 1px hairline border paired with subtle `shadow.1` for clean edge definition on light canvases.
* Component Foundation will specify the exact combination for individual components. The Elevation Foundation provides the depth capability without dictating mandatory usage.

---

### 7.9 Stacking Order (Z-Index) Decoupling Boundary
* **Core Rule**: **Visual elevation is completely decoupled from DOM stacking order (z-index).**
* An element can possess high z-index (e.g. a transparent click-outside backdrop or fixed invisible trigger) with zero elevation (`shadow.0`).
* Conversely, a raised card can have visual elevation (`shadow.1`) while residing in ordinary normal-flow document stacking.
* Phase 01A provisional z-index tokens (`z.index.*`) remain **PROVISIONAL** and are **not** finalized in this phase. Z-index architecture belongs to responsive layout and overlay management.

---

### 7.10 Accessibility Principle
* **Shadow is NEVER the sole carrier of interactive state.**
* Critical interactive states—such as `focused`, `selected`, `error`, and `disabled`—must always be communicated through locked semantic color, high-contrast borders, and focus rings (`color.focus.ring`).
* Elevation provides subtle spatial orientation and visual polish, but interactive affordances must meet WCAG 2.1 contrast standards without relying on shadow perception.

---

### 7.11 Cross-Platform Strategy
Elevation represents a shared, platform-agnostic depth concept:
* **Figma**: Elevation is expected to map later to Figma Effect Styles / appropriate Figma effect representation. The generated token artifact is an exchange source; actual Figma import/effect validation will happen in the Figma Library phase.
* **Web**: Maps to CSS `box-shadow` strings via `--ds-theme-elevation-*` custom properties.
* **iOS**: Will map via platform adapters to `CALayer` shadow properties or SwiftUI `.shadow()` modifiers.
* **Android**: Will map via platform adapters to `View.setElevation()` or Material 3 tonal elevation surfaces.
* Native adapters and conversion matrices are intentionally deferred and not implemented in this phase.

---

### 7.12 Dark Mode Boundary
* **Scope**: Only Light Mode elevation behavior is finalized and evaluated in Phase 01F.
* **Dark Mode Remains Provisional**: Dark Mode shadows cannot simply reuse Light Mode box-shadows (black shadows are invisible against dark canvas `#0F172A`).
* **Future Architectural Flexibility**: The Theme Elevation Contract ensures that when Dark Mode is formally designed:
  * Shadows can be softened, brightened with ambient edge lighting, or replaced with elevated surface lightening (tonal elevation).
  * Components will not require rewrites because they consume `theme.elevation.*`, not hardcoded CSS shadow values.

---

### 7.13 Approved Candidate Values Summary
* **Primitive Shadows (4 tokens)**: `shadow.0`, `shadow.1`, `shadow.2`, `shadow.3`.
* **Theme Elevation Contract (4 roles)**: `theme.elevation.none`, `theme.elevation.low`, `theme.elevation.medium`, `theme.elevation.high`.
* **Eliminated Provisional Debt**: `elevation.card`, `elevation.raised`, `elevation.dropdown`, `elevation.popover`, `elevation.modal`, `elevation.sm`, `elevation.md`, `elevation.lg`, `elevation.xl`, `elevation.inner`.
* **Semantic Pass-Through**: Zero redundant semantic elevation aliases.

---

### 7.14 Visual QA Verification & Non-Production Fixture
Visual verification of the candidate shadow tokens was conducted using an isolated, non-production test fixture:
* **Fixture Location**: `packages/design-system/qa/elevation-preview.html`
* **Visual Artifact**: `packages/design-system/qa/elevation-preview.png`
* **Test Conditions**: Identical test surfaces (dimensions, 8px radius, surface white `#FFFFFF`) evaluated against `color.background.default` (#FFFFFF), `color.background.canvas` (#F8FAFC), `color.background.subtle` (#F1F5F9), alongside 1px border separation comparisons and Airdata Green (#16610E) accent calibration.
* **QA Findings**:
  1. *Low vs. None*: Low is clearly distinguishable on all backgrounds without appearing decorative.
  2. *Visibility on Canvas*: Low provides subtle grounding on `#F8FAFC` without heavy outlines.
  3. *Medium Separation*: Medium jumps cleanly into an unmistakable floating layer.
  4. *High Prominence*: High establishes authoritative overlay depth while negative spread (`-4px`) prevents harsh dark halos.
  5. *Border Cleanliness*: Negative spread on Key shadow layers prevents muddying around 1px `#E2E8F0` borders.
  6. *Brand Harmony*: Low-alpha slate neutral shadows remain visually quiet and supportive beside saturated Airdata Green accents.
* **Perceived Depth Progression**: The elevation levels provide a clear progressive increase in perceived visual separation.
* **Verdict**: All candidate shadow values (`shadow.0` through `shadow.3`) are **visually validated, approved, and LOCKED**.

---

### 7.15 Remaining Provisional Areas
The following areas remain **PROVISIONAL** pending their dedicated foundation phases:
* Stacking Context & Z-Index Architecture (`z.index.*`).
* Motion & Animation Curves.
* Dark Mode (currently an architectural demonstration).
* Component Tokens (`button.*`, `card.*`, `dialog.*`, etc.).

---

## 8. Responsive / Layout Foundation (Phase 01G — Review Patch Approved)

The Responsive / Layout Foundation establishes a clean, mathematically sound, content-driven responsive infrastructure engineered across enterprise web applications, data dashboards, admin consoles, responsive web, mobile web, and cross-platform clients.

### 8.1 Responsive Philosophy & Content-Driven Layout
In the Airdata Design System, responsiveness is strictly **content-driven**, not device-driven:
* **Layout-Pressure Thresholds**: Breakpoints represent proven points of macro layout pressure where page structure requires genuine reorganization, rather than arbitrary hardware screen dimensions.
* **Removal of Premature Device Language**: Terms like "phablet," "iPad," "desktop sidebar threshold," or "master-detail view" are explicitly removed from Foundation definitions. Breakpoints describe macro layout composition and horizontal capacity:
  * **Base**: Narrow layout composition (single-column flows, stacked elements).
  * **md**: Intermediate macro composition / additional horizontal capacity.
  * **lg**: Wide macro composition / multi-region page layout capacity.
* **Component/Template Disclaimers**: Any component or template examples mentioned in foundation documentation are **ILLUSTRATIVE ONLY — NOT AN APPROVED COMPONENT OR TEMPLATE RULE**.
* **Component-Local Autonomy**: Internal component layouts are not governed by page-level breakpoints; component-local adaptation may later leverage CSS container queries (`@container`).

---

### 8.2 Mobile-First / Narrow-First Strategy
Web layout implementation adopts a strict **mobile-first (narrow-first)** architectural model:
* **Base Styles (No Media Query)**: Base CSS rules describe the narrowest, single-column viewport state ($0\text{px}$ up to the first threshold). $320\text{px}$ serves as a future narrow-width validation target (pending dedicated QA validation).
* **Progressive Enhancement**: Media queries progressively introduce multi-column layouts, expanded structural regions, and wider page gutters as viewport space increases.
* **No Duplicated Style Sheets**: The design system explicitly avoids separate device-specific style sheets. Layout wrappers adapt via shared, progressive media queries.

---

### 8.3 Approved Viewport Breakpoint Scale (Proven Macro Thresholds Only)
The primitive breakpoint scale is rationalized to **exactly two proven macro layout thresholds above Base**:

| Token | Nominal Reference (`px`) | Canonical Web `@media` Query | Initial Browser Base Context | Macro Composition & Capacity |
|---|---|---|---|---|
| *(Base)* | `0px` | Base CSS (no query) | N/A | **Narrow layout composition**: single-column stacked flows; $320\text{px}$ future narrow-width validation target |
| `breakpoint.md` | `768px` | `(min-width: 48em)` | $48\text{em} \approx 768\text{px}$ @ $16\text{px}$ base | **Intermediate macro composition**: additional horizontal capacity; gutter expands to $24\text{px}$, reference grid expands to 8 cols |
| `breakpoint.lg` | `1024px` | `(min-width: 64em)` | $64\text{em} \approx 1024\text{px}$ @ $16\text{px}$ base | **Wide macro composition**: multi-region page layout capacity; gutter expands to $32\text{px}$, reference grid expands to 12 cols |

#### Removal of Unproven Breakpoint Tokens (`sm`, `xl`, `2xl`):
* `breakpoint.sm` ($640\text{px}$), `breakpoint.xl` ($1280\text{px}$), and `breakpoint.2xl` ($1536\text{px}$) were identified as unproven assumptions lacking distinct Foundation macro layout shifts.
* These three tokens have been **completely removed** from `src/tokens/primitives/breakpoints.json`. No deprecated aliases are retained.
* Widths such as $640\text{px}$, $1280\text{px}$, $1440\text{px}$, and $1536\text{px}$ remain valuable design reference widths and visual QA test sizes, but they are **not** approved breakpoint tokens. A breakpoint may be added later only when a validated macro layout need requires it.

---

### 8.4 One Canonical Web Media-Query Unit (`em`)
The design system enforces **one canonical web media-query representation**:
* **Nominal Design References (`px`)**: Breakpoint definitions retain nominal design references (`768px`, `1024px`) for Figma, documentation, and tooling.
* **Canonical Web Queries (`em`)**: Generated web media queries use canonical `em` units:
  * `md`: `(min-width: 48em)`
  * `lg`: `(min-width: 64em)`
* **Browser Initial Font-Size Context**: Under CSS specifications, `em` units in media queries are evaluated against the browser user-agent's initial font size ($16\text{px}$ by default, where $48\text{em} = 768\text{px}$ and $64\text{em} = 1024\text{px}$).
* **Root Font-Size Boundary**: Media query `em` units do **not** imply that document-level `html { font-size: ... }` declarations directly redefine these thresholds. Browser zoom and user/browser text sizing preferences still require real-world visual QA.

---

### 8.5 CSS Variable / Breakpoint Suppression Boundary
> [!IMPORTANT]
> **Breakpoint Definitions Are Compile/Reference Constants, NOT Runtime CSS Custom Properties:**
> Standard CSS does not permit CSS custom properties inside media-query condition expressions (e.g. `@media (min-width: var(--ds-breakpoint-md))` is invalid CSS and ignored by browsers).

To prevent silent runtime layout bugs and misleading API surfaces:
1. **Suppression from `primitives.css`**: `--ds-primitive-breakpoint-*` custom properties are **strictly suppressed** and never emitted.
2. **TypeScript / JS Constants**: Breakpoints and canonical media queries are exported as typed constants in `tokens.ts`, `tokens.js`, and `tokens.d.ts`:
   ```typescript
   export const breakpoints = {
     md: '768px',
     lg: '1024px'
   } as const;

   export const mediaQueries = {
     md: '(min-width: 48em)',
     lg: '(min-width: 64em)'
   } as const;

   export type BreakpointTier = keyof typeof breakpoints; // 'md' | 'lg'
   ```
3. **Literal Media Queries in Stylesheets**: Any generated or component CSS consumes the canonical literal strings: `@media (min-width: 48em)` and `@media (min-width: 64em)`.

---

### 8.6 Content Containers as Layout Rules / Capabilities (Not Tokens)
Raw container dimensions (`65ch`, `1280px`, `100%`) have been **completely removed** from `src/tokens/semantic/layout.json` to uphold token architecture discipline (preventing raw layout dimension literals in the Semantic token graph).

Instead, container strategies are formalized as **Approved Layout Capabilities / Rules**:

| Layout Capability / Rule | CSS Specification | Behavior & Purpose | Context of Use |
|---|---|---|---|
| **Rule A: Fluid Application Container** | `inline-size: 100%;` | Spans full available page width; no universal shared max-width cap. | Data-dense enterprise consoles, real-time monitoring dashboards, maps, high-column tabular data grids. |
| **Rule B: Constrained Content Container** | `max-inline-size: 80rem;` ($\approx 1280\text{px}$ @ $16\text{px}$ base) | Caps maximum width on wide displays to prevent uncomfortable horizontal stretch. | Form workflows, settings, account management, wizard flows, where excessive line-length degrades usability. |
| **Rule C: Readable Prose Measure** | `max-inline-size: 65ch;` | Constrains long-form typographic line length to $60–75$ characters per line. | Editorial documentation, legal terms, articles, release notes. **Not** for dashboards, forms, or data grids. |

* These are macro layout rules and capabilities. They may later become template/Figma styles if real implementation evidence supports it. No CSS utility classes are created in this phase.

---

### 8.7 Semantic Page Gutter Foundation
Page gutters (the horizontal edge padding separating viewport boundaries from page content) adapt dynamically using **locked Phase 01D spacing primitives**:

| Semantic Token | Value | Primitive Reference | Responsive Viewport Target | Rationale |
|---|---|---|---|---|
| `layout.gutter.compact` | `16px` | `{space.16}` (`1rem`) | Base narrow viewports ($< 48\text{em}$ / $< 768\text{px}$) | Preserves horizontal real estate on narrow screens |
| `layout.gutter.default` | `24px` | `{space.24}` (`1.5rem`) | Intermediate viewports ($48\text{em} \le \text{viewport} < 64\text{em}$) | Balanced breathing room for intermediate macro layouts |
| `layout.gutter.wide` | `32px` | `{space.32}` (`2rem`) | Wide desktop viewports ($\ge 64\text{em}$ / $\ge 1024\text{px}$) | Caps outer gutter to prevent wasting workspace on large enterprise monitors |

* **CSS Output in `semantic.css`**:
  * `--ds-layout-gutter-compact: var(--ds-primitive-space-16);`
  * `--ds-layout-gutter-default: var(--ds-primitive-space-24);`
  * `--ds-layout-gutter-wide: var(--ds-primitive-space-32);`
* **Zero Additional Tiers**: Exactly 3 gutter tiers are approved and retained.

---

### 8.8 Candidate Reference Column Grid (4 / 8 / 12 Tiers)
To provide shared macro layout guidance across design and engineering, the system establishes a candidate reference grid:

| Viewport Range | Column Count | Column Gap (Gutter) | Locked Spacing Token | Composition Role |
|---|---|---|---|---|
| **Base Narrow** ($< 48\text{em}$ / $< 768\text{px}$) | **4 columns** | `16px` | `space.16` | Fluid single-column stacks and 2-column input pairings |
| **Intermediate** ($48\text{em} \le \text{viewport} < 64\text{em}$) | **8 columns** | `20px` | `space.20` | Dual-pane or asymmetrical split compositions |
| **Wide Desktop** ($\ge 64\text{em}$ / $\ge 1024\text{px}$) | **12 columns** | `24px` | `space.24` | Universal multi-region enterprise workspace (divisible by 2, 3, 4, 6) |

* **Macro Guidance Only**: The column grid provides macro layout orientation. Internal component layouts are **not** required to align to it.
* **No Production Components / Utilities**: No production grid components or utility classes are created in this foundation phase.
* **Component Autonomy**: Foundation documentation does not bind form fields, cards, or inputs to particular grid column spans.

---

### 8.9 Horizontal Overflow & Reflow Guidance
* **Relaxed Overflow Rule**: Page-level horizontal scrolling should be avoided. Localized horizontal overflow may be used where content is intrinsically wide and reflow would destroy its meaning or usability.
* **Illustrative Intrinsically Wide Structures**:
  * Data tables with extensive column sets
  * Timelines and Gantt views
  * Charts and complex visualizations
  * Code blocks and syntax diffs
  * Maps and geographic canvases
* *(Note: These examples are illustrative only; no components are created in this phase.)*

---

### 8.10 Accessibility, Reflow, and Browser Zoom Claims
* **Accurate Foundation Claim**:
  > *"The Responsive/Layout Foundation is designed to support reflow, browser zoom, increased text sizing, and narrow viewport adaptation. Actual accessibility compliance must be validated at the Component and Template levels using production content and interaction patterns."*
* **Foundation Principles Retained**:
  * Viewport meta tags must **never** disable user zoom (`user-scalable=no` is strictly prohibited).
  * Avoid fixed-height text containers that risk text clipping under font enlargement.
  * Prefer fluid wrapping and progressive vertical stacking over truncation.
  * No premature claims of full WCAG 2.1 1.4.10 compliance across the Design System are made prior to component/template validation.

---

### 8.11 Figma Reference Frames vs. QA Sample Widths
The design system clearly distinguishes between **approved breakpoint reference frames** and **QA sample frame widths**:

1. **Approved Breakpoint Reference Frames**:
   * `768px` (md threshold)
   * `1024px` (lg threshold)
2. **QA / Presentation Sample Frame Widths**:
   * `375px` (Narrow mobile reference)
   * `767px` (1px below md threshold)
   * `768px` (Exactly at md threshold)
   * `1023px` (1px below lg threshold)
   * `1024px` (Exactly at lg threshold)
   * `1440px` (Wide desktop presentation reference)

* **Figma Boundary**: Figma does not execute CSS media queries. Later Figma responsive documentation may utilize separate reference frames, Auto Layout, constraints, layout grids, and component properties where useful. No Figma Library is built in this phase.

---

### 8.12 Visual QA Verification & Transition Contact Sheet
Visual QA was executed using an isolated, non-production test fixture evaluated across all 6 review frame widths:
* **Test Fixture**: `packages/design-system/qa/layout-preview.html`
* **Single Contact Sheet Artifact**: `packages/design-system/qa/layout-preview-contact-sheet.png`
* **Individual Rendered Viewports**:
  * `packages/design-system/qa/layout-preview-375.png` ($375\text{px}$ Base mobile)
  * `packages/design-system/qa/layout-preview-767.png` ($767\text{px}$ Base right before md threshold)
  * `packages/design-system/qa/layout-preview-768.png` ($768\text{px}$ md threshold transition)
  * `packages/design-system/qa/layout-preview-1023.png` ($1023\text{px}$ md right before lg threshold)
  * `packages/design-system/qa/layout-preview-1024.png` ($1024\text{px}$ lg threshold transition)
  * `packages/design-system/qa/layout-preview-1440.png` ($1440\text{px}$ Wide desktop workspace)

#### Visual QA Evaluation (10 Questions):
1. *Is 16px gutter comfortable at 375?* **YES**. 16px (`layout.gutter.compact`) provides ample edge breathing room without constraining content or pushing elements into horizontal scroll.
2. *Does 767 &rarr; 768 produce an understandable transition?* **YES**. At 768px, the gutter immediately steps from 16px to 24px and the reference grid expands from 4 to 8 columns, clearly signaling intermediate horizontal capacity.
3. *Does 1023 &rarr; 1024 produce an understandable transition?* **YES**. At 1024px, the gutter steps from 24px to 32px and the grid expands from 8 to 12 columns, establishing a true multi-region desktop layout.
4. *Does any transition create accidental overflow?* **NO**. Viewport measurements confirm `scrollWidth == clientWidth` across all widths with zero page-level horizontal overflow.
5. *Are 8 columns viable immediately at 768?* **YES**. At 768px width with 24px gutters and 20px column gaps, each column receives $\approx 72.5\text{px}$, which is well-suited for dual-pane and 2-column card structures.
6. *Are 12 columns viable immediately at 1024?* **YES**. At 1024px width with 32px gutters and 24px column gaps, each column receives $\approx 58\text{px}$, providing flexible 2, 3, 4, and 6-column subdivisions.
7. *Does 32px desktop page gutter waste enterprise workspace?* **NO**. Capping the outer gutter at 32px prevents the excessive 64px–80px margins seen in consumer websites, reserving maximum width for data-heavy consoles.
8. *Does the 1280 constrained-layout RULE behave naturally without needing a breakpoint?* **YES**. Operating as an intrinsic layout capability (`max-inline-size: 80rem; margin-inline: auto;`), it centers smoothly on screens wider than 1280px without requiring an explicit media query.
9. *Does 65ch remain clearly a readable-content rule rather than a generic application width?* **YES**. 65ch constrains reading lines to $60–75$ characters per line for long-form prose while dashboards and forms fluidly expand.
10. *Does the full-width model remain useful at 1440?* **YES**. Fluid 100% container layout spans the full 1440px workspace cleanly, essential for dense enterprise monitoring and high-column data tables.

---

### 8.13 Approved Layout Values Summary
* **Approved Breakpoint Primitives (2 tokens)**:
  * `breakpoint.md`: `768px` (nominal reference) $\rightarrow$ `(min-width: 48em)`
  * `breakpoint.lg`: `1024px` (nominal reference) $\rightarrow$ `(min-width: 64em)`
* **Approved Semantic Page Gutters (3 tokens)**:
  * `layout.gutter.compact`: `{space.16}` (`16px` / `1rem`)
  * `layout.gutter.default`: `{space.24}` (`24px` / `1.5rem`)
  * `layout.gutter.wide`: `{space.32}` (`32px` / `2rem`)
* **Approved Layout Rules / Capabilities (3 rules)**:
  * Fluid Container: `inline-size: 100%;`
  * Constrained Container: `max-inline-size: 80rem;` ($\approx 1280\text{px}$)
  * Readable Measure: `max-inline-size: 65ch;`
* **Candidate Reference Grid**: 4 columns ($< 48\text{em}$), 8 columns ($48\text{em} \le \text{viewport} < 64\text{em}$), 12 columns ($\ge 64\text{em}$).

---

## 9. Motion Foundation (Phase 01H — Approved / Proposed Locked)

The Motion Foundation establishes a restrained, purposeful motion vocabulary for the Airdata multi-product Design System. Engineered to support enterprise web applications, data dashboards, complex forms, responsive mobile web, consumer-facing touchpoints, and future cross-platform native clients, motion in Airdata exists strictly to communicate state change, spatial continuity, hierarchy, and responsive feedback.

---

### 9.1 Motion Philosophy & Purposeful Movement
Motion in the Airdata Design System must always have an explicit communicative reason. The system explicitly rejects decorative animation, gratuitous looping, and cinematic visual flourishes that distract users or impede workflow velocity.
* **Functional Communication**: Motion communicates five core interaction events:
  1. *State Change*: Indicating toggles, active selections, expansions, and form states.
  2. *Hierarchy*: Guiding optical attention toward freshly appeared or prioritized surfaces.
  3. *Entry & Exit*: Providing spatial orientation as overlays appear and depart.
  4. *Continuity*: Maintaining user mental models as elements change dimensions or positions.
  5. *Feedback*: Confirming interactive touch, click, hover, or keyboard actuation.
* **Personality Attributes**: Calm, deliberate, responsive, professional, modern.
* **Enterprise Velocity First**: Animations must never delay task completion, block data entry, or induce cognitive fatigue during repetitive daily usage.

---

### 9.2 Approved Duration Scale
The duration scale is intentionally compact, consisting of **exactly 4 non-zero / zero primitive tokens**:

| Token | Raw Value | `$type` | Interaction Scope & Behavioral Role |
|---|---|---|---|
| `motion.duration.none` | `0ms` | `duration` | **Instant / No-Duration Capability**: Zero movement delay. Used for immediate programmatic state changes, automated test resets, and selective reduced-motion overrides. |
| `motion.duration.fast` | `100ms` | `duration` | **Rapid Local Feedback**: Tight feedback for micro-interactions (*illustrative examples only: hover, active press, switch toggles, icon transforms*). |
| `motion.duration.standard` | `200ms` | `duration` | **Ordinary State / Visibility Transition**: Baseline duration for standard in-view component transitions (*illustrative examples only: dropdown menus, tooltips, popovers, accordion expands*). |
| `motion.duration.slow` | `300ms` | `duration` | **Larger or Spatially Significant Transition**: Paced transition for coordinated spatial overlays (*illustrative examples only: modal dialog entries, slide-over drawers, sheet movements*). |

> [!NOTE]
> **Component Mapping Disclaimer:**
> Any component names mentioned above (buttons, switches, dropdowns, tooltips, popovers, accordions, modals, drawers) serve strictly as **ILLUSTRATIVE EXAMPLES — NOT APPROVED COMPONENT MOTION MAPPINGS**.
> Actual component duration selection and transition binding remain future decisions to be formalized in Component Foundation.

---

### 9.3 Duration Naming Rationale
The design system adopts **semantic scale tier naming** (`none`, `fast`, `standard`, `slow`) rather than direct-millisecond naming (`100`, `200`, `300`):
* **Interaction Scope Signaling**: Unlike physical spacing or radius tokens (where designers specify discrete pixel geometry), animation durations represent perceived operational speed classes. Names like `fast` and `standard` immediately convey purpose and operational scale to designers and developers without requiring mental conversion of raw milliseconds.
* **Figma & Designer Ergonomics**: Maps cleanly to Figma prototype transition pickers without ambiguity.
* **Cross-Platform Scheduling**: Allows platform-specific native rendering engines (e.g. Android Animators, iOS Core Animation, Web Animations API) to adjust low-level scheduling while preserving consistent conceptual tiers across platforms.

---

### 9.4 Approved Easing Scale (Restrained Velocity Curves)
Easing defines the velocity curve of an animation. Airdata strictly utilizes **standard cubic-bezier curves** with all control points strictly constrained within the unit range $[0, 1]$:

| Token | Cubic-Bezier Value | `$type` | Acceleration Profile & Interaction Role |
|---|---|---|---|
| `motion.easing.standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | `cubicBezier` | **Balanced Acceleration/Deceleration**: Smooth entry and exit for ordinary in-place state motion (e.g. in-view state changes, active tab sliding, color transitions). |
| `motion.easing.enter` | `cubic-bezier(0, 0, 0.2, 1)` | `cubicBezier` | **Decelerating Arrival into Rest**: Arrives at deliberate velocity and gently settles into resting position (e.g. entering overlays, reveals). |
| `motion.easing.exit` | `cubic-bezier(0.4, 0, 1, 1)` | `cubicBezier` | **Accelerating Departure from Rest**: Starts smoothly and accelerates out of view without lingering (e.g. dismissed surfaces, closes). |

---

### 9.5 Absence of Spring and Bounce Motion
* **Strict Prohibition of Overshoot**: Elastic, spring, wobble, and bounce primitives are **strictly prohibited** in the shared Airdata Foundation.
* **Enterprise Suitability**: Overshoot curves distract from data, create visual fatigue in repetitive administrative workflows, and imply playful consumer games rather than professional mission-critical software.
* **Validation**: Every coordinate in `motion.json` satisfies $0 \le x_1, y_1, x_2, y_2 \le 1$.

---

### 9.6 Token Architecture: Primitive vs. Semantic Decision
* **Primitive-Only Foundation**: Motion tokens are tokenized **strictly at the Primitive level** (`motion.duration.*`, `motion.easing.*`).
* **No Redundant Semantic Pass-Through**: Identical to the approved Phase 01E Radius and Phase 01F Elevation architectures, the system explicitly **rejects creating a redundant semantic layer** (e.g. creating `transition.fast` that merely points to `motion.duration.fast`). Such aliases add zero semantic value.
* **Component-Level Consumption**: Future Component Tokens (e.g. `button.transition.duration`, `dialog.enter.easing`) will directly reference primitive motion tokens in Phase 02.

---

### 9.7 Themeability Decision: Universal Shared Foundation
* **Shared Across Products**: Motion is defined as a universal, invariant system constant across all Airdata products.
* **Predictability Over Brand Personality**: In enterprise applications, consistent interaction predictability, muscle memory, and responsiveness far outweigh brand-specific animation styling.
* **Zero Theme Overrides**: Neither `core`, `airdata`, `product-a`, nor `product-b` theme files contain motion overrides. A future product may only introduce bespoke motion behavior via an explicitly documented architectural exception.

---

### 9.8 Reduced-Motion Strategy & Accessibility Policy
Airdata Design System requires a reduced-motion strategy as an internal accessibility policy. `prefers-reduced-motion` is the primary web mechanism for respecting a user's motion preference. Actual accessibility compliance must be validated at component and product levels.
* **Selective Reduction, Not Universal Reset**: The system explicitly avoids naive blanket CSS resets such as `* { animation: none !important; transition: none !important; }`, which can break JavaScript transition events (`transitionend`), collapse layout heights prematurely, and cause unstyled layout jumps.
* **Behavioral Principles**:
  * **Remove or Substantially Reduce Non-Essential Movement**: Avoid large sweeping translations, zooms, parallax, and bouncing.
  * **Allow Immediate State Changes**: State changes can happen without delay (`motion.duration.none: 0ms` serves as an instant/no-motion capability, though not every reduced-motion case requires an absolute zero reset).
  * **Allow Restrained Non-Spatial Feedback**: Retain opacity cross-fades, color shifts, or outline highlights where useful.
  * **Preserve Essential Communication**: Ensure users always perceive that a state change has occurred.
  * **Allow Essential Motion**: Permit motion only where genuinely required and validated for comprehension.
* **Zero Dedicated Reduced Tokens**: Handled cleanly via CSS media queries (`@media (prefers-reduced-motion: reduce)`) without bloating the token graph with duplicated `motion.reduced.*` namespaces.

---

### 9.9 Preferred Animation Properties & Performance Guidance
`transform` and `opacity` are generally preferred for visual motion because modern browsers can often composite them efficiently and they usually avoid layout recalculation.
* **Real-World Profiling**: Actual rendering performance depends on browser engine, device hardware, layer composition, page content, and specific implementation, and must be profiled where performance matters.
* **No Blanket FPS Guarantees**: The design system does not make blanket 60fps/120fps guarantees.
* **Layout-Affecting Properties**: Properties such as `width`, `height`, `top`, `left`, `margin`, and `padding` affect layout geometry. They may be animated when genuinely necessary (e.g. accordion expansion), but require care and profiling.

---

### 9.10 Explicit Prohibition of `transition: all`
The Airdata Design System strictly prohibits the usage of `transition: all` in components:
> [!CAUTION]
> **Prohibition of `transition: all`:**
> 1. **Unintended Property Animation**: Any transitionable property that changes may unexpectedly animate during unrelated state updates.
> 2. **Accidental Motion**: Future style changes can accidentally acquire motion without developer intent.
> 3. **Reasoning Difficulty**: Timing and duration become difficult to reason about across diverse component states.
> 4. **Performance Risk**: Performance risk becomes harder to control when arbitrary properties trigger transitions.
> 5. **Predictability**: Explicit property lists are significantly more predictable, testable, and maintainable.
> **Rule**: Component transitions must always explicitly specify target CSS properties:
> ```css
> /* APPROVED */
> transition: transform var(--ds-primitive-motion-duration-fast) var(--ds-primitive-motion-easing-standard),
>             opacity var(--ds-primitive-motion-duration-fast) var(--ds-primitive-motion-easing-standard);
> 
> /* STRICTLY PROHIBITED */
> transition: all var(--ds-primitive-motion-duration-fast);
> ```

---

### 9.11 Focus & Accessibility Boundary
* **Prompt Focus Visibility**: Keyboard focus indication must become visible promptly and must not be delayed by decorative motion.
* **Focus Geometry Deferred**: Exact focus-ring thickness, offset, geometry, and component behavior remain future Accessibility / Component decisions.
* **Locked Foundation Alignment**: Phase 01B owns approved focus color roles (`--ds-color-focus-ring`, `--ds-theme-brand-focus`). Phase 01E explicitly deferred exact focus-ring thickness and geometry. Motion Foundation does not own or approve focus-ring geometry.

---

### 9.12 Elevation Motion Boundary
* **Phase 01F Elevation Unchanged**: The locked 4-tier elevation shadow system (`shadow.0` through `shadow.3`) remains strictly unchanged.
* **Component-Level Elevation Transitions**: When components later transition elevation (e.g. a card transitioning between elevation tiers), they will combine elevation tokens with motion tokens (`transition: box-shadow var(--ds-primitive-motion-duration-fast) var(--ds-primitive-motion-easing-standard)`).
* **No Automatic Elevation Rules**: Foundation introduces zero automatic hover or pressed elevation animations.

---

### 9.13 Responsive Layout & Breakpoint Boundary
* **Phase 01G Responsive Layout Unchanged**: Breakpoints (`md: 768px`, `lg: 1024px`) and layout container rules remain strictly locked.
* **No Automatic Layout Animations**: Layout reflow across media-query boundaries must reflow naturally and instantaneously. The system strictly prohibits triggering animations merely because a viewport crosses `48em` or `64em`.

---

### 9.14 Cross-Platform Strategy
The shared Motion Foundation defines conceptual duration/easing references.
* **Conceptual References**: Motion tokens describe platform-neutral mathematical durations (milliseconds) and normalized cubic-bezier coordinates ($x_1, y_1, x_2, y_2$).
* **Web Implementation**: Maps directly to CSS custom properties (`--ds-primitive-motion-duration-*`, `--ds-primitive-motion-easing-*`) and JavaScript/TypeScript constants.
* **Native Adapters (Future)**: Future native adapters may map these concepts to platform-appropriate animation APIs (e.g. SwiftUI `Animation.timingCurve`, Jetpack Compose `CubicBezierEasing`). Exact native timing behavior must be validated per platform. Native adapters are not built in this phase.

---

### 9.15 Figma Prototype Mapping Strategy
Motion tokens provide prototype reference values for Figma:
* **Figma Prototype Reference Mappings**:
  * `motion.duration.none` $\rightarrow$ Reference for Figma **Instant** transition.
  * `motion.duration.fast` ($100\text{ms}$) $\rightarrow$ Reference for Figma **Smart Animate** ($100\text{ms}$).
  * `motion.duration.standard` ($200\text{ms}$) $\rightarrow$ Reference for Figma **Smart Animate** ($200\text{ms}$).
  * `motion.duration.slow` ($300\text{ms}$) $\rightarrow$ Reference for Figma **Smart Animate** ($300\text{ms}$).
* **Figma Custom Easing Curves**:
  * `standard` $\rightarrow$ Custom Cubic Bezier $(0.4, 0.0, 0.2, 1.0)$.
  * `enter` $\rightarrow$ Custom Cubic Bezier $(0.0, 0.0, 0.2, 1.0)$.
  * `exit` $\rightarrow$ Custom Cubic Bezier $(0.4, 0.0, 1.0, 1.0)$.
* **Prototype Guidance**: Smart Animate is appropriate only when frame/layer structure supports it. Figma prototypes do not prove production runtime behavior; actual Figma Library validation happens later.

---

### 9.16 Dynamic Visual QA Verification & Non-Production Fixture
Visual and dynamic verification of candidate motion tokens was conducted using an isolated, non-production test fixture:
* **Fixture Location**: `packages/design-system/qa/motion-preview.html` (strictly unexported).
* **Genuine `prefers-reduced-motion` Emulation**: Tested under Chrome's native `--force-prefers-reduced-motion` CLI flag, verifying that `@media (prefers-reduced-motion: reduce)` activates directly without requiring simulated class overrides.
* **Rendered Visual Artifacts**:
  * `packages/design-system/qa/motion-preview.png` (Default Rest State)
  * `packages/design-system/qa/motion-preview-active.png` (Triggered Active State)
  * `packages/design-system/qa/motion-preview-media-reduced.png` (Genuine OS Media Feature Reduced Motion Rest State)
  * `packages/design-system/qa/motion-preview-media-reduced-active.png` (Genuine OS Media Feature Reduced Motion Active State)
  * `packages/design-system/qa/motion-preview-reduced.png` (Simulated Reduced Motion Mode)
  * `packages/design-system/qa/motion-preview-reduced-active.png` (Simulated Reduced Motion Active State)
* **Test Elements**: Abstract geometric blocks only (no real buttons, cards, modals, or screens). Side-by-side translation ($120\text{px}$), opacity cross-fade ($0.2 \rightarrow 1.0$), scale ($0.92 \rightarrow 1.0$), and velocity curve tracks.

#### Dynamic QA Evaluation (10 Motion Questions):
1. *Is 100ms perceptible without feeling like a hard cut?* **YES**. At 100ms, the transition is instantaneous enough for tactile micro-feedback without feeling like a harsh frame cut.
2. *Does 200ms feel responsive under repeated use?* **YES**. In repeated cycles, 200ms provides smooth state revelation without hindering operator interaction cadence.
3. *Does 300ms feel appropriate without becoming sluggish?* **YES**. 300ms provides smooth spatial continuity for larger overlays without dragging.
4. *Are 100 / 200 / 300 meaningfully distinct?* **YES**. The intervals ($0\text{ms}$, $100\text{ms}$, $200\text{ms}$, $300\text{ms}$) represent distinct operational scales with unmistakable temporal separation.
5. *Does standard easing feel balanced and unobtrusive?* **YES**. The velocity profile accelerates and decelerates smoothly with zero overshoot or rubber-banding.
6. *Does enter easing settle naturally?* **YES**. Enter easing arrives with deliberate initial speed and gently settles into place.
7. *Does exit easing leave quickly without appearing abrupt?* **YES**. Exit easing starts smoothly and accelerates out of view to dismiss briskly.
8. *Does repeated small translation feel calm rather than gimmicky?* **YES**. Modest translation distances maintain spatial coherence without sweeping across broad viewports.
9. *Does reduced-motion behavior remove or reduce unnecessary spatial motion?* **YES**. Under reduced motion, spatial translations are suppressed, falling back to immediate changes or calm cross-fades.
10. *Could these values be repeatedly used in enterprise workflows without fatigue?* **YES**. Capping durations at 300ms, forbidding bounce, and eliminating gratuitous motion ensures high operational velocity and zero visual fatigue.

---

### 9.17 Approved Motion Values Summary
* **Approved Primitive Durations (4 tokens)**:
  * `motion.duration.none`: `0ms`
  * `motion.duration.fast`: `100ms`
  * `motion.duration.standard`: `200ms`
  * `motion.duration.slow`: `300ms`
* **Approved Primitive Easings (3 tokens)**:
  * `motion.easing.standard`: `cubic-bezier(0.4, 0, 0.2, 1)`
  * `motion.easing.enter`: `cubic-bezier(0, 0, 0.2, 1)`
  * `motion.easing.exit`: `cubic-bezier(0.4, 0, 1, 1)`

---

## 10. Status Breakdown: Approved vs. Provisional

| Domain | Status | Notes |
|---|---|---|
| **Foundation Architecture (DAG & Theming)** | **LOCKED** | Unidirectional flow: Primitives $\rightarrow$ Theme Roles $\rightarrow$ Semantic $\rightarrow$ Component |
| **Light Mode Color Foundation** | **LOCKED** | Approved Phase 01B 12-step neutral scale (0–950), Airdata corporate green `#16610E`, focus contract |
| **Typography Foundation** | **LOCKED** | Segoe UI stack, 4 weights, 9 sizes, safe line-heights, 13 semantic roles, Vietnamese diacritic support |
| **Spacing Foundation** | **LOCKED** | Canonical 14-token direct-pixel scale (0 to 96), 4px rhythm, 2px restricted optical token |
| **Radius Foundation** | **LOCKED** | 7 direct-nominal tokens (0, 2, 4, 8, 12, 16, full), Theme Radius Contract; pass-through semantic aliases removed |
| **Border Width Foundation** | **LOCKED** | 3 direct-nominal tokens (0, 1, 2), 0.5px hairline rejected, border-style omitted |
| **Elevation & Shadow Foundation** | **LOCKED** | 4 primitive shadows (shadow.0–3), Theme Elevation Contract (none, low, medium, high); visually validated via QA fixture |
| **Responsive Breakpoints & Layout Foundation** | **LOCKED** | 2 macro breakpoint thresholds (md, lg) & Base, canonical `em` media queries, 3 semantic gutters, 3 layout container rules, 4/8/12 candidate reference grid |
| **Motion Foundation** | **LOCKED** | 4 primitive durations (none, fast, standard, slow), 3 primitive easings (standard, enter, exit); validated via QA fixture |
| **Component Architecture & Accessibility Contract (Phase 02A)** | **PROPOSED FOR APPROVAL** | Canonical token grammar, 6 orthogonal state axes, 2px/2px focus geometry, target sizing (24px/44px), size vocabulary (sm/md/lg); [docs/component-foundation.md](docs/component-foundation.md) |
| **Stacking Order & Z-Index** | **PROVISIONAL** | Configured for compilation; pending responsive layout/overlay review |
| **Dark Mode Overrides** | **PROVISIONAL** | Architecture demonstration only; not an approved Dark Mode |
| **Sample Themes (Product A / B)** | **EXAMPLE ONLY** | Architecture demonstration only; not approved product themes |

---

## 11. Figma Artifact Status

`packages/design-system/dist/figma/figma-variables.json` is generated using the **W3C Design Tokens Community Group (DTCG)** specification.

> [!IMPORTANT]
> **Figma Output Status:**
> `figma-variables.json` is an **exchange/generated token artifact intended for later Figma Variables mapping and import validation**.
> * Elevation tokens are expected to map later to **Figma Effect Styles** / appropriate Figma effect representations rather than raw color variables.
> * Breakpoint thresholds map to **Figma reference artboard dimensions** and **Layout Grid styles** (4, 8, 12 columns).
> * Motion tokens map to **Figma Prototype interaction parameters** (Smart Animate timing and custom easing curves).
> * The generated token file serves as an exchange source; actual Figma import, collections, modes, aliases, and library structure will be validated and refined in the future Figma Library phase.
> * Direct production-ready Figma Library compatibility is **not** claimed prior to dedicated Figma validation.

---

## 12. Component Architecture & Accessibility Contract (Phase 02A)

The complete canonical Component Architecture, Token Naming Grammar, Anatomy Taxonomy, Orthogonal State Model, and Accessibility Contracts are maintained in:
👉 **[`packages/design-system/docs/component-foundation.md`](docs/component-foundation.md)**

### Key Architectural Pillars:
1. **Foundation Consumption**: Colors consume semantic roles (`color.action.*`, `color.text.*`, `color.border.*`); Typography consumes semantic roles (`text.label.*`, `text.body.*`); Spacing consumes primitives (`space.8`, `space.16`); Radius and Elevation consume Theme Contracts (`theme.radius.*`, `theme.elevation.*`); Motion consumes primitives (`motion.duration.*`, `motion.easing.*`).
2. **Component Token Grammar**: `component.<component>.<variant?>.<part?>.<property>.<state?>`.
3. **Orthogonal State Model**: 6 independent axes (Interaction, Availability, Validity, Selection, Editability, Activity).
4. **Active vs Pressed**: `active` represents transient physical press (:active); `pressed` represents persistent toggle state (`aria-pressed`).
5. **Canonical Baseline State**: **`default`** (consistently replacing `rest`).
6. **Native HTML Semantics First**: Semantic native tags (`<button>`, `<input>`, `<select>`, `<fieldset>`) preferred over generic `div`/`span` ARIA reimplementations.
7. **Candidate Focus-Visible Geometry**: `2px` solid ring (`color.focus.ring`), `2px` offset exposing the underlying surface, `0ms` instant transition. Marked candidate pending human visual review.
8. **Focus vs Invalid Coexistence**: Outer focus ring outside 2px offset + inner error border (`color.border.error`) render simultaneously.
9. **Touch / Pointer Target Strategy**: Visual control size distinct from interactive hit area. Minimum design reference: $24\text{px}$ (acknowledging WCAG 2.2 SC 2.5.8 exceptions); preferred touch target: $44\text{px}$ in touch-oriented contexts without relying exclusively on `@media (pointer: coarse)`.
10. **Canonical Size Vocabulary**: `sm`, `md`, `lg` for interactive controls. Component size is distinct from macro interface density.
11. **Non-Production QA Fixture**: `packages/design-system/qa/component-foundation-preview.html` (strictly unexported).







