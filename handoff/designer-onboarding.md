# Airdata Design System — Designer Onboarding Guide

This guide establishes the operating model, token bindings, component sets, and Figma synchronization protocols for product designers working on the Airdata Design System.

---

## 1. Cardinal Rule: Source of Truth

> [!IMPORTANT]
> In the Airdata Design System, **CODE AND TOKENS ARE THE SOLE SOURCE OF TRUTH**.  
> Figma is a downstream consumer of code contracts. Designers must never manually edit token values, create rogue font styles, or publish untracked components directly in Figma without prior code token proposal and architectural sign-off.

---

## 2. Locked Figma Foundations (Phase 04A)

The foundation synchronization layer maps code tokens directly into Figma Variables and Styles with deterministic SHA-256 fingerprinting:

### A. Four Locked Variable Collections
1. **Primitive Collection**: Raw scales for Color (Neutral, Primary, Accent, Status), Spacing (`0` to `64px`), Radius (`none` to `full`), and Breakpoints (`Base`, `md: 768px`, `lg: 1024px`).
2. **Semantic Collection**: Role-based color tokens for light mode (`surface`, `text`, `border`, `interactive`). Contains provisional dark mode modes under `[data-color-scheme="dark"]`.
3. **Component Collection**: 687 scoped component token bindings directly mapped to code CSS variables (`--ds-*`).
4. **Layout Collection**: Breakpoints, gutters (`compact: 16px`, `default: 24px`, `wide: 32px`), and container constraints.

### B. Typography & Text Styles (13 Locked Styles)
- **Primary Typeface**: **Segoe UI** (`'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif`).  
  *(Do NOT substitute with Inter, Roboto, Helvetica, or system defaults in Figma).*
- **13 Locked Text Styles**:
  - `Display / 2xl` (36px / 44px line-height, bold)
  - `Display / xl` (30px / 38px, bold)
  - `Heading / lg` (24px / 32px, semibold)
  - `Heading / md` (20px / 28px, semibold)
  - `Heading / sm` (18px / 26px, semibold)
  - `Body / lg Regular` (16px / 24px, regular)
  - `Body / lg Medium` (16px / 24px, medium)
  - `Body / md Regular` (14px / 20px, regular)
  - `Body / md Medium` (14px / 20px, medium)
  - `Body / sm Regular` (12px / 18px, regular)
  - `Body / sm Medium` (12px / 18px, medium)
  - `Caption / Regular` (11px / 16px, regular)
  - `Caption / Medium` (11px / 16px, medium)

### C. Effect Styles (4 Locked Elevations)
- `Elevation / 1`: Subtle border highlight + soft 2px ambient drop shadow (cards, table rows).
- `Elevation / 2`: 4px shadow for interactive dropdowns, selects, and popovers.
- `Elevation / 3`: 8px shadow for fixed floating action bars and sticky navigation overlays.
- `Elevation / 4`: 16px deep ambient shadow + key shadow for modal dialogs and alert drawers.

### D. Corporate Brand Color
- **Airdata Forest Green**: `#16610E` (`--ds-color-primary-600`).
- Provides strict WCAG 2.1 AA contrast compliance (> 4.5:1) against white (`#FFFFFF`) canvas surfaces.

---

## 3. Locked Component Mappings (Phase 04B)

Figma component sets are deterministically bound to the 23 production React component families:

### A. Variant Explosion Guardrail
- Every component set in Figma strictly enforces a ceiling of **<= 165 total variants**.
- Uncontrolled Cartesian permutations (multiplying state × size × variant × density × icons) are strictly forbidden.

### B. Structural Composition Pattern
For high-complexity components, the design system utilizes **Structural Composition** rather than mega-variant sets:
- **`DataTable`**: Modeled with slot instances for column headers, cell records, selection controls, and pagination footers.
- **`Dialog`**: Composed using separate slot subcomponents (`DialogHeader`, `DialogBody`, `DialogFooter`).

### C. Table & DataTable Density Contract
Designers must strictly use the two approved density modes:
- **`comfortable` (default)**: Standard 12px vertical padding on cells.
- **`compact`**: Dense 6px vertical padding for flight dispatcher grids.
- *Never invent `normal`, `relaxed`, or custom spacing overrides.*

---

## 4. Iconography System (27 Seed Icons)

All icons are authored on a 24×24 pixel-perfect grid with a 2px stroke width, rounded caps, and rounded joins:

| Category | Count | Accent Permitted? | Icon Export Names |
|---|---|---|---|
| **Signature Aviation** | 6 | **YES** (`accent={true}`) | `AircraftIcon`, `AirportIcon`, `RouteIcon`, `MapIcon`, `RadarIcon`, `FlightAnalyticsIcon` |
| **Mono Utility** | 14 | **NO** (Monochrome only) | `HomeIcon`, `SearchIcon`, `UserIcon`, `SettingsIcon`, `CalendarIcon`, `BellIcon`, `DownloadIcon`, `UploadIcon`, `EditIcon`, `DeleteIcon`, `CheckIcon`, `CloseIcon`, `ChevronDownIcon`, `MoreHorizontalIcon` |
| **Status / Feedback** | 4 | **NO** (Semantic colors only) | `WarningIcon`, `InfoIcon`, `SuccessIcon`, `ErrorIcon` |
| **DataTable Sort Targets** | 3 | **NO** (Monochrome state only) | `SortNeutralIcon`, `SortAscendingIcon`, `SortDescendingIcon` |

> [!CAUTION]
> Do NOT create or use synthetic chevron exports (`ChevronLeftIcon`, `ChevronRightIcon`, `ChevronUpIcon`) or invented status names (`AlertCircle`, `CheckCircle`). The 27 icons listed above constitute the entire locked Phase 03A/04B seed inventory.

---

## 5. Live Figma Status & Publishing Limitations

- **Current State**: Phase 04A and Phase 04B artifacts exist as **local JSON manifests and plugin integration scaffolds** in the repository under `figma/foundations/` and `figma/components/`.
- **Live Publishing Status**: **NOT PERFORMED** (`realFigmaPublishing: "NOT_PERFORMED"`).
- Publishing to the live corporate Airdata Figma Team Library requires explicit human authorization and manual import via the Figma Plugin.

---

## 6. Future Figma Import Checklist (UNVERIFIED / PENDING AUTHORIZATION)

The following checklist represents the planned manual execution steps for the upcoming live library publication phase:

- [ ] **Step 1**: Open Airdata Official Team Workspace in Figma desktop app.
- [ ] **Step 2**: Create a clean file named `Airdata Design System — Core Library (v0.1.0)`.
- [ ] **Step 3**: Launch the local manifest importer plugin located at `figma/plugin/`.
- [ ] **Step 4**: Import `figma/foundations/variables.json` to generate the 4 Variable Collections.
- [ ] **Step 5**: Import `figma/foundations/styles.json` to create the 13 Segoe UI Text Styles and 4 Effect Styles.
- [ ] **Step 6**: Run the Component Scaffold Importer using `figma/components/manifest.json`.
- [ ] **Step 7**: Verify that all 23 component sets have variant counts <= 165.
- [ ] **Step 8**: Verify that the 6 Signature Aviation icons correctly display the dual-tone brand green accent layer.
- [ ] **Step 9**: Conduct side-by-side visual audit against `qa/figma-components-preview.html`.
- [ ] **Step 10**: Publish to Airdata Team Library with version label `v0.1.0-rc.1`.

For full token definitions, consult the [Architecture Blueprint](architecture.md).
