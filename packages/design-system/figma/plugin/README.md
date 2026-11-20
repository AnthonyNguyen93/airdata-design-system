# Airdata Design System — Real Figma Foundations & Components Import Plugin (Phase 06A & Phase 06B.1)

A functional, locally runnable Figma Desktop development plugin designed to import and reconcile the Airdata Design System foundations, icons, and basic UI components directly into any open Figma Design file (`.fig`).

The plugin produces **REAL editable native Figma vector nodes, components, component sets, properties, variants, and variable bindings**. It does not substitute screenshots, raster images, JSON-only mappings, or non-editable SVG previews for native components.

---

## Scope & Architectural Guarantees

### 1. Foundations Scope (Phase 06A — Preserved & Locked)
- **3 Variable Collections**:
  - `DS / Primitives`: 165 unique variables (Mode: `Value`)
  - `DS / Theme`: 12 unique variables (Mode: `Airdata`, bound via variable aliases to Primitives)
  - `DS / Semantic`: 160 unique variables across 2 modes (`Light` and `Dark (Provisional)`, bound via variable aliases)
  - **Total: 337 unique variables** (accounting for 320 semantic mode value assignments).
- **13 Typography Text Styles**:
  - Canonical roles from Display Lg to Code.
  - Airdata UI (Regular, Medium, Semibold, Bold) and Airdata UI (Regular).
  - **Dynamic Font Resolution Engine**: Queries available font records via `figma.listAvailableFontsAsync()`. Resolves weight 500 to `Semibold` when native `Medium` is absent (such as standard Windows Airdata UI), preserving interactive label emphasis without silent family substitution.
  - **Fail-stop font policy**: Sync halts immediately if required font families (`Airdata UI`, `Airdata UI`) are missing locally.
- **4 Elevation Effect Styles**:
  - Level 0 (flat surface reset) through Level 3 (calibrated dual drop shadows).

### 2. Icon Scope (Phase 06B.1 — 27 Native Editable Icons)
- **27 Real Native Vector Icon Components**:
  - **14 Mono Utility Icons**: Search, Home, User, Settings, Calendar, Bell, Download, Upload, Edit, Delete, Check, Close, ChevronDown, MoreHorizontal.
  - **6 Signature Aviation Icons**: Aircraft, Airport, Route, Map, Radar, FlightAnalytics. Supports controlled accent layer.
  - **4 Status Feedback Icons**: Success, Warning, Error, Info.
  - **3 Sort Target Icons**: `SortNeutralIcon`, `SortAscendingIcon`, `SortDescendingIcon`.
- **Fidelity Guarantees**:
  - 24×24 coordinate system (`viewBox="0 0 24 24"`).
  - Native editable Figma vector paths with stroke geometry.
  - Rounded stroke caps and stroke joins (`strokeLinecap: ROUND`, `strokeLinejoin: ROUND`).
  - Stroke width 2px (`strokeWeight: 2`).
  - Zero hardcoded hex codes; vector strokes bound to `currentColor` or existing semantic color variables (`Brand / Primary`, `Semantic / Color / Text / Primary`, status colors).
  - Documented 5 size targets: 12, 16, 20, 24, 32.

### 3. Basic Component Families (Phase 06B.1 — 8 Families, 119 Variants)
- **8 Native Component Sets with Auto Layout**:
  - **Button** (15 rationalized variants):
    - Variants: `primary`, `secondary`, `subtle`, `ghost`, `danger` (5)
    - Sizes: `sm`, `md`, `lg` (3)
    - Variant Axes: `Variant` (5) × `Size` (3) = 15 variants.
    - Variant Explosion Rationale: Interactive states (`hover`, `active`, `focus`) are documentation/specimen-only, avoiding unnecessary variant proliferation; `Disabled` and `Loading` are controlled via native Figma Component Properties with bound layer references.
    - Properties: `Label` (Text), `HasLeadingIcon` (Boolean), `HasTrailingIcon` (Boolean), `Disabled` (Boolean), `Loading` (Boolean)
    - Corner Radius Fidelity: `sm` = 4px (`Radius / Sm`), `md` = 8px (`Radius / Md`), `lg` = 12px (`Radius / Lg`)
  - **IconButton** (15 rationalized variants):
    - Variants: 5 × Sizes: 3 = 15 variants
    - Properties: `AriaLabel` (Text), `Disabled` (Boolean), `Loading` (Boolean)
    - Corner Radius Fidelity: `sm` = 4px, `md` = 8px, `lg` = 12px
  - **Input** (8 representative structural composition variants):
    - Sizes: `sm`, `md`, `lg`; States: `default`, `hover`, `focus`, `disabled`, `readonly`; Validation: `default`, `error`
    - Corner Radius Fidelity: 8px bound to `Radius / Md`
    - Properties: `LabelText` (Text), `HasLabel` (Boolean), `Placeholder` (Text), `Value` (Text), `HasHelperText` (Boolean), `HelperText` (Text), `HasErrorMessage` (Boolean), `ErrorMessage` (Text), `Required` (Boolean), `Disabled` (Boolean)
  - **Textarea** (9 representative structural composition variants):
    - Sizes: `sm`, `md`, `lg`; States: `default`, `hover`, `focus`, `disabled`, `readonly`; Validation: `default`, `error`; Resize: `vertical`, `none`
    - Corner Radius Fidelity: 8px bound to `Radius / Md`
    - Properties: `LabelText` (Text), `HasLabel` (Boolean), `Placeholder` (Text), `HasHelperText` (Boolean), `HelperText` (Text), `HasErrorMessage` (Boolean), `ErrorMessage` (Text), `Required` (Boolean), `Disabled` (Boolean)
  - **Badge** (36 variants):
    - Variants: `neutral`, `brand`, `success`, `warning`, `error`, `info` (6)
    - Appearances: `subtle`, `solid`, `outline` (3)
    - Sizes: `sm`, `md` (2)
    - Corner Radius Fidelity: 9999px bound to `Radius / Full`
    - Properties: `Label` (Text), `HasIcon` (Boolean)
  - **Checkbox** (12 variants):
    - Sizes: `sm`, `md`, `lg` (3)
    - States: `default`, `hover`, `focus`, `disabled` (4)
    - Corner Radius Fidelity: 4px bound to `Radius / Sm`
    - Properties: `Checked` (Boolean), `Indeterminate` (Boolean), `LabelText` (Text), `HasLabel` (Boolean), `HasHelperText` (Boolean), `HelperText` (Text), `Disabled` (Boolean), `Invalid` (Boolean)
  - **Radio** (12 variants):
    - Sizes: `sm`, `md`, `lg` (3)
    - States: `default`, `hover`, `focus`, `disabled` (4)
    - Corner Radius Fidelity: 9999px bound to `Radius / Full`
    - Properties: `Selected` (Boolean), `LabelText` (Text), `HasLabel` (Boolean), `HasHelperText` (Boolean), `HelperText` (Text), `Disabled` (Boolean)
  - **Switch** (12 variants):
    - Sizes: `sm`, `md`, `lg` (3)
    - States: `default`, `hover`, `focus`, `disabled` (4)
    - Corner Radius Fidelity: 9999px bound to `Radius / Full`
    - Properties: `On` (Boolean), `LabelText` (Text), `HasLabel` (Boolean), `HasHelperText` (Boolean), `HelperText` (Text), `Disabled` (Boolean)
- **Total Variants**: Exactly 119 variants across 8 sets.
- **Variant Explosion Rule Conformance**: Every component set is strictly capped under the 120 variant ceiling (maximum is 36 in Badge).
- **Figma Variable Binding API Fidelity**:
  - Color fills and strokes bound via official `figma.variables.setBoundVariableForPaint(paint, "color", variable)` assigned back to `node.fills` and `node.strokes`.
  - Corner radii, spacing, and dimensions bound via supported `node.setBoundVariable` fields (`topLeftRadius`, etc.).
- **320 Token Bindings**: Component fills, strokes, corner radii, and text styles resolve to existing 06A variables and styles.

### 4. Forms & Feedback Component Families (Phase 06B.2A — 5 Families, 37 Variants)
- **5 Native Component Sets with Auto Layout**:
  - **Select** (8 representative structural composition variants):
    - Sizes: `sm` (32px), `md` (40px), `lg` (48px)
    - States: `default`, `hover`, `focus`, `disabled`
    - Validation: `default`, `error`
    - Properties: `LabelText` (Text), `HasLabel` (Boolean), `ValueText` (Text), `HasHelperText` (Boolean), `HelperText` (Text), `Disabled` (Boolean), `Required` (Boolean)
    - Corner Radius: 8px bound to `Radius / Md`
    - Chevron Down vector indicator, field shell label and helper/error text slots.
  - **Combobox** (10 representative structural composition variants):
    - Sizes: `sm` (32px), `md` (40px), `lg` (48px)
    - PopupState: `closed`, `open`, `disabled`
    - Validation: `default`, `error`
    - Properties: `LabelText` (Text), `HasLabel` (Boolean), `Placeholder` (Text), `Value` (Text), `Disabled` (Boolean), `Required` (Boolean)
    - Corner Radius: 8px bound to `Radius / Md`
    - Search glyph, clear button, chevron expand button, and attached `PopupListbox` with 3 option rows and `Elevation / 2` shadow for open variants.
  - **Alert** (4 semantic intent variants):
    - Variants: `info`, `success`, `warning`, `error`
    - Properties: `TitleText` (Text), `DescriptionText` (Text), `HasTitle` (Boolean), `HasIcon` (Boolean), `HasAction` (Boolean)
    - Semantic feedback variable bindings for subtle fills, borders, and status icons.
    - Title/body text hierarchy and trailing dismiss button.
  - **Spinner** (3 size variants):
    - Sizes: `sm` (16px, 2px stroke), `md` (24px, 2.5px stroke), `lg` (36px, 3px stroke)
    - Properties: `LabelText` (Text), `HasLabel` (Boolean)
    - Real vector circular arc geometry with subtle border track and primary brand active arc.
  - **Progress** (12 size × variant combinations):
    - Sizes: `sm` (4px), `md` (8px), `lg` (12px)
    - Variants: `brand`, `success`, `warning`, `error`
    - Properties: `LabelText` (Text), `Value` (Text), `HasLabel` (Boolean), `ShowValue` (Boolean)
    - Corner Radius: 9999px bound to `Radius / Full`
    - Representative 65% fill bar (156px) and header label/percentage value.
- **Total Variants**: Exactly 37 variants across 5 sets.
- **Canvas Section**: Dedicated review section `Airdata Design System / Forms & Feedback` (`x = 0, y = 1750, w = 3600, h = 1400`) with zero collision with basic component rows (y <= 1650).

### 5. Navigation & Overlays Component Families (Phase 06B.2B — 7 Families, 42 Variants)
- **7 Native Component Sets with Auto Layout**:
  - **Breadcrumb** (6 rationalized variants):
    - Types: `link`, `current`
    - Visual Axes: `HasIcon` (false/true), `HasSeparator` (false/true)
    - Separator: Native ChevronRight chevron indicator between items.
    - Properties: `Label` (Text), `HasIcon` (Boolean), `HasSeparator` (Boolean), `Current` (Boolean)
    - Current-page item is visually distinguished (font weight 600, text primary color).
  - **Tabs** (5 rationalized variants):
    - Orientations: `horizontal` (4 states: default, hover, active, disabled), `vertical` (active)
    - Visual Indicator: 2px active border indicator bound to `Brand / Primary` with zero layout shift.
    - Properties: `Label` (Text), `HasIcon` (Boolean), `Active` (Boolean), `Disabled` (Boolean)
  - **Pagination** (7 rationalized variants):
    - Types: `page` (default, hover), `current` (active page), `ellipsis` (overflow boundary), `previous` (default, disabled), `next` (default)
    - Controls: Supported ChevronLeft and ChevronRight chevron vector geometry without fabricating unauthorized icon masters.
    - Properties: `Label` (Text), `Current` (Boolean), `Disabled` (Boolean)
  - **Tooltip** (4 directional variants):
    - Sides: `top`, `bottom`, `left`, `right` (Align: `center`)
    - Arrow Pointer: Native directional triangular pointer attached to tooltip bubble with matching dark surface token (`Elevation / 3` surface).
    - Properties: `Content` (Text)
  - **Popover** (4 directional variants):
    - Sides: `bottom`, `top`, `right`, `left` (Align: `start`)
    - Surface: White card surface with `Elevation / 2` shadow, title header, body text, action button, and directional pointer notch.
    - Properties: `Title` (Text), `Content` (Text), `HasClose` (Boolean)
  - **Menu** (8 item and state variants):
    - Types: `item` (default, hover, focus, disabled, destructive default, destructive hover), `separator`, `label`
    - Layout: Auto Layout menu row with leading icon slot, text label, and trailing shortcut slot.
    - Properties: `Label` (Text), `Shortcut` (Text), `HasIcon` (Boolean), `Disabled` (Boolean), `Destructive` (Boolean)
  - **Dialog** (8 structural variants):
    - Structural axes: `HasHeader` (false/true), `HasDescription` (false/true), `HasFooter` (false/true)
    - Modal Composition: 480px width elevated container with title, description, close icon button, and secondary/primary action footer buttons.
    - Properties: `Title` (Text), `Description` (Text), `ConfirmLabel` (Text), `CancelLabel` (Text), `HasClose` (Boolean)
- **Total Variants**: Exactly 42 variants across 7 sets.
- **Canvas Section**: Dedicated review section `Airdata Design System / Navigation & Overlays` (`x = 0, y = dynamicY, minWidth = 3160, minHeight = 1600`) with dynamic safe placement below all prior content (clearance >= 120px).

### 6. Safety & Idempotency Guarantees
- **Zero Credentials**: No Figma Personal Access Tokens (PAT), OAuth tokens, or hardcoded secrets.
- **Zero External Network Calls**: Operates 100% locally on the active document within the user's authorized Figma session.
- **Safe Ownership & Collision Avoidance**: Uses `pluginData` namespace (`airdata-ds`) to track managed objects. Pre-existing user components or styles with colliding names are skipped and never overwritten or deleted.
- **Idempotency**: Repeated execution reconciles existing objects and produces zero duplicate icons, component sets, variables, collections, or styles.

---

## Prerequisites & System Requirements

- **Operating System**: Windows 10/11 (or macOS / Linux).
- **Figma App**: **Figma Desktop app** is required for local plugin development manifest loading.
- **Target File**: An open **Figma Design file** (`figma.editorType === 'figma'`). FigJam and Figma Slides are not supported.
- **Required Fonts**:
  - `Airdata UI` (Windows system font, weights: Regular, Semibold, Bold).
  - `Airdata UI` (Windows system monospace font, weight: Regular).

---

## Installation & Reload in Figma Desktop

### How to Reload the Plugin After an Update
If you previously had the plugin open in Figma Desktop:
1. Close the plugin window (click the **X** or press `Esc`).
2. Re-launch the plugin:
   - **Option 1 (Shortcut)**: Press `Ctrl + Alt + P` (Windows) / `Cmd + Option + P` (macOS) to **Re-run last plugin**.
   - **Option 2 (Menu)**: Go to **Plugins** → **Development** → **Airdata Design System — Foundations & Components**.
3. The plugin will immediately load the updated `code.js` and `ui.html` from disk.

### Initial Installation (Step-by-Step)

#### Step 1: Pre-build Verification (Optional)
The plugin runtime is pre-bundled and self-contained in `code.js`. To regenerate the bundle:

```powershell
cd "C:\Users\ADMIN\Desktop\Design System\packages\design-system"
node scripts/build-figma-plugin.js
```

#### Step 2: Open Figma Desktop
Launch the Figma Desktop application and open or create any Figma Design file (`.fig`) where you want to import the Airdata foundations and components.

#### Step 3: Import Plugin from Manifest

Exact path to manifest:
```text
C:\Users\ADMIN\Desktop\Design System\packages\design-system\figma\plugin\manifest.json
```

- Click the Figma menu icon (top left).
- Select **Plugins** → **Development** → **Import plugin from manifest...**.
- Select `manifest.json`.

The plugin **Airdata Design System — Foundations & Components** will appear under **Development Plugins**.

---

## Plugin Tabs & Execution Workflow

### Tab 1: Preflight Plan
- Default launch runs Foundations Preflight in **DRY RUN** mode.
- Validates environment, fonts, collections, and variables. Zero canvas mutations.

### Tab 2: Execution & Log
- Click **Execute Import** in footer to create or reconcile Foundations (3 collections, 337 variables, 13 text styles, 4 effect styles).

### Tab 3: Document Audit
- Read-only 9-point verification of foundational collections, variables, aliases, and styles.

### Tab 4: Font Diagnostics
- Displays discovered styles for Airdata UI with role-to-style mappings.

### Tab 5: Icons & Components (Phase 06B.1)
- **Preflight Requirement**: Verifies that Foundations collections (`DS / Primitives`, `DS / Theme`, `DS / Semantic`) are present before component import.
- **Dry Run Components**: Inspects canvas and plans creation of 27 icons and 8 basic component families without mutating canvas.
- **Import Icons & Components**: Creates:
  - 27 native icon components on canvas in an organized grid layout.
  - 8 basic component sets (Button, IconButton, Input, Textarea, Badge, Checkbox, Radio, Switch) totaling 119 variants with Auto Layout, text layers, component properties, and variable bindings.
- **Audit Components**: Executes an automated 9-point audit on active canvas verifying:
  - 27 icon components present.
  - Category breakdown: 14 Mono, 6 Signature, 4 Status, 3 Sort Targets.
  - Vector geometry intact on all 27 icons (zero raster substitutes).
  - All 8 basic component families present.
  - Variant counts match Phase 04B matrix (Total: 119).
  - Variant explosion safety (all <= 120).
  - Component properties populated.
  - Ownership metadata intact (`airdata-ds:managed = "true"`).
  - Zero duplicate managed objects.

### Tab 6: Forms & Feedback (Phase 06B.2A)
- **Prerequisite Requirements**:
  - Phase 06A Foundations (337 variables across 3 collections).
  - Phase 06B.1 Basic Components (27 native icons, 8 basic component sets totaling 119 variants).
  - Supports deep canvas traversal (recognizes valid icons and sets nested inside sections, e.g. `Airdata Design System / Icons`).
- **Section Hierarchy & Child Containment**:
  - All 5 managed component sets (`Select`, `Combobox`, `Alert`, `Spinner`, `Progress`) are guaranteed direct children of the managed section (`set.parent === formsSection`).
  - Section bounds dynamically resize (min 3100×1300) to comfortably contain all 5 sets with padding, accommodating open Combobox listbox specimens (162px height).
  - Coordinates are section-local: Row 1 (`Select` x=60 y=80, `Combobox` x=1380 y=80); Row 2 (`Alert` x=60 y=610); Row 3 (`Spinner` x=60 y=880, `Progress` x=680 y=880).
- **Dynamic Safe Placement**:
  - Section position is computed dynamically using `getOccupiedCanvasBounds` based on existing canvas content (`dynamicY = Math.max(occupied.maxY + 120, 2000)`), preventing overlap with Phase 06B.1 basic components (which end at y ≈ 1830).
- **Safe Hierarchy Reconciliation**:
  - Reconciles pre-existing imports where component sets were misplaced at page root.
  - Safely reparents them using `formsSection.appendChild(set)` while preserving component IDs, variants, component properties, and external instance links.
- **Audit Forms & Feedback (17-point check)**:
  - Validates section reconciliation (exactly 1 managed section), section parenting (`parent === formsSection`), geometric containment, zero overlap with basic components, zero mutual overlap between advanced sets, token bindings, component properties, ownership tags, and canvas bounds clearance.

### Tab 7: Navigation & Overlays (Phase 06B.2B)
- **Prerequisite Requirements**:
  - Phase 06A Foundations (337 variables across 3 collections).
  - Phase 06B.1 Basic Components (27 native icons, 8 basic component sets totaling 119 variants).
  - Phase 06B.2A Forms & Feedback Components (5 component sets totaling 37 variants).
- **Section Hierarchy & Child Containment**:
  - All 7 managed component sets (`Breadcrumb`, `Tabs`, `Pagination`, `Tooltip`, `Popover`, `Menu`, `Dialog`) are guaranteed direct children of the managed section (`set.parent === navSection`).
  - Section bounds dynamically resize (min 3160×1600) to comfortably contain all 7 sets with padding.
  - Section-local layout:
    - Row 1: `Breadcrumb` (x=60, y=80), `Tabs` (x=1040, y=80), `Pagination` (x=1920, y=80)
    - Row 2: `Tooltip` (x=60, y=390), `Popover` (x=960, y=390), `Menu` (x=2080, y=390)
    - Row 3: `Dialog` (x=60, y=770, w=2980, h=750)
- **Dynamic Safe Placement**:
  - Section position is computed dynamically using `getOccupiedCanvasBounds` based on existing canvas content (`dynamicY = Math.max(occupied.maxY + 120, 3600)`), preventing overlap with all prior sections and user artwork.
- **Safe Hierarchy Reconciliation**:
  - Reconciles existing imports where component sets were placed at page root.
  - Safely reparents them into `Airdata Design System / Navigation & Overlays` while preserving component master IDs, variants, component properties, and external instance links.
- **Audit Navigation & Overlays (17-point check)**:
  - Validates section reconciliation (exactly 1 managed section), section parenting (`parent === navSection`), geometric containment, zero overlap with basic or advanced sets, zero mutual overlap between nav/overlay sets, token bindings, component properties, ownership tags, and canvas bounds clearance.

### Prerequisite Diagnostic & Metadata Reconciliation Tools (Available in Tabs 5, 6 & 7)
- **Document Diagnostic Inspector**:
  - Read-only inspection traversing the active Figma canvas up to depth 4.
  - Reports total nodes scanned, native icon masters (managed, legacy, inSection vs atPageRoot, 4 categories breakdown), basic component sets (managed, legacy, variants count), advanced sets, and section containers.
  - Displays interactive diagnostic table with node roles, types, hierarchies, and managed statuses.
  - Strictly distinguishes native `COMPONENT` masters from visual specimens, ordinary `FRAME` specimens, and `INSTANCE` nodes.
- **Safe Managed-Object & Hierarchy Reconciliation**:
  - Restores official `airdata-ds` ownership metadata (`managed`, `sourceId`, `figmaName`, `category`, `kind`) on recognized native component masters and sets without duplicating nodes.
  - Automatically identifies unparented Forms & Feedback sets and reparents them safely into the managed section.
  - Strictly preserves unmanaged user frames, shapes, and specimen objects untouched.

---

## Retesting Steps in Figma Desktop (Phase 06B.2B Navigation & Overlays)

1. **Reload Plugin**: In Figma Desktop, close the plugin dialog and press `Ctrl + Alt + P` (Windows) or `Cmd + Option + P` (macOS).
2. **Navigate to Tab 7 ("7. Navigation & Overlays")**.
3. **Inspect Document**: Click **Document Diagnostic** to view the canvas hierarchy and verify node statuses.
4. **Run Preflight**: Click **Dry Run Navigation & Overlays** — confirm `Preflight Passed: Ready to Import` with 27 icons, 8 basic sets, and 5 forms sets recognized.
5. **Import Navigation & Overlays**: Click **Import Navigation & Overlays**.
   - Notice that the dedicated section `Airdata Design System / Navigation & Overlays` is created and placed safely below all prior canvas content.
   - All 7 component sets (`Breadcrumb`, `Tabs`, `Pagination`, `Tooltip`, `Popover`, `Menu`, `Dialog`) totaling 42 variants are created with Auto Layout, typography bindings, color bindings, and editable component properties.
6. **Audit Document**: Click **Audit Navigation & Overlays** — confirm all **17/17 checks PASS** with green checkmarks.
7. **Visual Verification**:
   - In Figma canvas, select the `Airdata Design System / Navigation & Overlays` section.
   - Expand the section in the Layers panel: verify that all 7 component sets are indented as direct child nodes of the section.
   - Inspect individual specimens:
     - `Breadcrumb`: long labels, item hierarchy, separator chevron.
     - `Tabs`: active 2px border indicator, hover, disabled.
     - `Pagination`: current active page, boundary ellipsis, chevron controls.
     - `Tooltip`: directional arrow pointers (top, bottom, left, right), dark surface.
     - `Popover`: directional arrow pointers, elevated card layout, title, body, action.
     - `Menu`: item states, destructive items, separators, labels.
     - `Dialog`: header, description, footer layout, close button, actions, elevation.

---

## Automated Verification Suite

Run all verification suites locally:

```powershell
cd "C:\Users\ADMIN\Desktop\Design System\packages\design-system"

# Phase 06A Foundations Runtime & Diagnostics (96 checks)
node scripts/verify-figma-runtime.js

# Phase 04A Foundations Contract (112 checks)
node scripts/verify-figma-foundations.js

# Phase 04B Components Specification (175 checks)
node scripts/verify-figma-components.js

# Phase 06B.1 Icons & Basic Components Runtime (68 checks)
node scripts/verify-figma-basic-components.js

# Phase 06B.2A Forms & Feedback Components Runtime (incl. diagnostic & reconciliation)
node scripts/verify-figma-advanced-components.js

# Phase 06B.2B Navigation & Overlays Components Runtime
node scripts/verify-figma-navigation-overlays.js

# Full project test suite (26 pipeline commands)
npm test
```
