# Tài liệu bàn giao Designer · Airdata Design System

This guide establishes the operating model, token bindings, component sets, and Figma synchronization protocols for product designers working on the Airdata Design System.

---

## 1. Cardinal Rule: Source of Truth

> [!IMPORTANT]
> In the Airdata Design System, **CODE AND TOKENS ARE THE SOLE SOURCE OF TRUTH**.  
> Figma is a downstream consumer of code contracts. Designers must never manually edit token values, create rogue font styles, or publish untracked components directly in Figma without prior code token proposal and architectural sign-off.

---

## 2. Locked Figma Foundations (Phase 04A)

The foundation synchronization layer maps code tokens directly into Figma Variables and Styles with deterministic SHA-256 fingerprinting (`sourceFingerprint: 864fc7e1...`):

### A. Three Canonical Variable Collections
The Figma foundation manifest (`figma/foundations/variables.json` and `figma/generated/figma-foundations-manifest.json`) defines exactly **3 collections** and **337 unique variables**:

1. **`DS / Primitives`**:
   - **165 unique variables** across 1 mode (`Value`).
   - Scales: Colors (Neutral 0–950, Brand Green, Accent, Status ramps), Spacing (14 steps: `0` to `96px`), Radius (7 steps: `0` to `16px`, `Full: 9999px`), Border Width (3 steps: `0`, `1`, `2px`), and Breakpoints (`Base`, `md: 768px`, `lg: 1024px`).
2. **`DS / Theme`**:
   - **12 unique variables** across 1 mode (`Airdata`).
   - Maps brand identity roles (`Brand / Primary: #16610E`, `Brand / On Primary: #FFFFFF`, `Brand / Focus: #16610E`) and theme radii (`Radius / None`, `Radius / Sm`, `Radius / Md`, `Radius / Lg`, `Radius / Full`).
3. **`DS / Semantic`**:
   - **160 unique variables** across **2 modes**: `Light` and `Dark (Provisional)`.
   - Maps role-based tokens: `Surface / *`, `Text / *`, `Border / *`, and interactive `Action / *` states.
   - Note: 160 unique variables evaluated across 2 modes generate 320 mode-value assignments. Unique variable count remains strictly **160**.

*(Layout grids, gutters, and motion curves are classified in `figma/foundations/metadata.json` as layout-grid and documentation metadata, not separate variable collections).*

### B. Typography & Text Styles
- **Primary Typeface**: **Airdata UI**, including technical text. The shared Figma file has 17 styles, including 13 foundation roles and 4 expansion styles. The [live typography guide](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4321-695) shows the actual style, size, line height and weight.
- **13 Locked Text Styles** are tracked in the Phase 04A manifest. The values below are from the foundation roles in the shared file:
  1. `Typography / Display / Lg` (48px / 60px line-height, Bold 700)
  2. `Typography / Heading / Xl` (32px / 40px, Bold 700)
  3. `Typography / Heading / Lg` (24px / 33px, SemiBold 600)
  4. `Typography / Heading / Md` (20px / 27.5px, SemiBold 600)
  5. `Typography / Heading / Sm` (16px / 22px, SemiBold 600)
  6. `Typography / Body / Lg` (18px / 29.3px, Regular 400)
  7. `Typography / Body / Md` (16px / 24px, Regular 400)
  8. `Typography / Body / Sm` (14px / 21px, Regular 400)
  9. `Typography / Label / Lg` (16px / 20px, SemiBold 600)
  10. `Typography / Label / Md` (14px / 17.5px, SemiBold 600)
  11. `Typography / Label / Sm` (12px / 15px, SemiBold 600)
  12. `Typography / Caption` (12px / 18px, Regular 400)
  13. `Typography / Code` (14px / 21px, Regular 400)

Confirm the designer receiving the handoff can select Airdata UI. The [Airdata UI migration ZIP](../packages/design-system/figma/airdata-ui-migration.zip) contains 14 TTF faces in `desktop/`. Install them on the machine running Figma Desktop when Airdata UI is missing from the font picker. Personal font availability and access to a published Figma library need to be checked from the recipient's account.

### C. Effect Styles (4 Locked Elevations)
All 4 elevation tiers are defined in `figma/foundations/effect-styles.json`:
- `Effect / Elevation / 0`: Level 0 — Explicit zero shadow (flat / base surface reset).
- `Effect / Elevation / 1`: Level 1 — Low elevation subtle lift for raised cards and sticky elements (`0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.06)`).
- `Effect / Elevation / 2`: Level 2 — Medium elevation floating lift for dropdowns, popovers, and menus (`0 6px 12px -2px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.06)`).
- `Effect / Elevation / 3`: Level 3 — High elevation prominent floating lift for dialogs, drawer panels, and modal backdrops (`0 16px 32px -4px rgba(15, 23, 42, 0.12), 0 4px 8px -2px rgba(15, 23, 42, 0.06)`).

### D. Corporate Brand Color
- **Airdata Forest Green**: `#16610E` (`Brand / Primary`).
- Provides strict WCAG 2.1 AA contrast compliance (> 4.5:1) against white (`#FFFFFF`) canvas surfaces.

---

## 3. Locked Component Mappings (Phase 04B)

The Phase 04B synchronization manifest covers the 23 baseline React modules. For later component families, see the [code parity matrix](../CODE_PARITY_V1.md).

### A. Variant Explosion Guardrail
- Every component set in Figma strictly enforces a ceiling of **<= 165 total variants**.
- Structural composition is used for complex components (`DataTable`, `Dialog`) instead of monolithic Cartesian variant matrices.

### B. Property Taxonomy
Component sets utilize 6 standardized Figma property types matching TypeScript contracts:
1. `Variant`: Visual hierarchy (`primary`, `secondary`, `subtle`, `ghost`, `danger`).
2. `Size`: Dimensional tier (`sm`, `md`, `lg`).
3. `State`: Interaction state (`default`, `hover`, `focus`, `disabled`).
4. `Density`: Tabular density (`compact`, `comfortable`). *Zero `normal` or `relaxed`.*
5. `Boolean Toggle`: Visibility toggles (`leadingIcon`, `trailingIcon`, `loading`).
6. `Slot / Instance Swap`: Subcomponent insertion points.

---

## 4. Biểu tượng trong Figma

Mở **02.1 · Icons**, tìm tên nghiệp vụ hoặc tên tiếng Anh trong Assets. Chèn instance rồi đổi thuộc tính `Style`. Chọn Outline cho thao tác thường dùng, Filled cho mục đang chọn và Accent để nhấn chi tiết nghiệp vụ. Với vé hoặc tiền, dùng nhãn đi kèm. [Kiểu hiển thị biểu tượng](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1449) · [Bảng điểm nhấn](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1498)

### React 0.1.0 · 27 seed icons

The React seed icons are authored on a 24×24 pixel-perfect grid with a 2px stroke width, rounded caps, and rounded joins:

| Category | Count | Accent Permitted? | Icon Export Names |
|---|---|---|---|
| **Signature Aviation** | 6 | **YES** (`accent={true}`) | `AircraftIcon`, `AirportIcon`, `RouteIcon`, `MapIcon`, `RadarIcon`, `FlightAnalyticsIcon` |
| **Mono Utility** | 14 | **NO** (Monochrome only) | `HomeIcon`, `SearchIcon`, `UserIcon`, `SettingsIcon`, `CalendarIcon`, `BellIcon`, `DownloadIcon`, `UploadIcon`, `EditIcon`, `DeleteIcon`, `CheckIcon`, `CloseIcon`, `ChevronDownIcon`, `MoreHorizontalIcon` |
| **Status / Feedback** | 4 | **NO** (Semantic colors only) | `WarningIcon`, `InfoIcon`, `SuccessIcon`, `ErrorIcon` |
| **DataTable Sort Targets** | 3 | **NO** (Monochrome state only) | `SortNeutralIcon`, `SortAscendingIcon`, `SortDescendingIcon` |

> [!CAUTION]
> Do NOT create or use synthetic chevron exports (`ChevronLeftIcon`, `ChevronRightIcon`, `ChevronUpIcon`) or invented status names (`AlertCircle`, `CheckCircle`). The 27 icons listed above constitute the entire locked seed inventory.

---

## 5. Live Figma Status & Publishing Limitations

- **Completed Sync**: Phase 04A and Phase 04B foundation and component mapping specifications are fully generated and locked in `figma/foundations/` and `figma/components/`.
- **Local Plugin Scaffold**: A local importer plugin scaffold exists in `packages/design-system/figma/plugin/` for local developer testing.
- **Runtime Import Verification**: The original scaffold recorded **NOT PERFORMED** for its runtime verification. The working file now contains the component and icon boards linked above.
- **Live Team Library Publishing**: **NOT PERFORMED** (`realFigmaPublishing: "NOT_PERFORMED"`). This manifest records the historical publication status. Confirm the current version and team access before rollout.
- **Authentication & Permissions**: Live library publication must be performed directly by authorized organization designers/administrators logged in through approved enterprise SSO workflows. Implementers must never request or handle administrator credentials directly.

---

## 6. Future Figma Import Checklist (UNVERIFIED / PENDING AUTHORIZATION)

> [!NOTE]
> The following checklist represents the proposed execution steps for authorized administrators during future live library publication. This procedure has not yet been executed or verified in a live Figma environment:

- [ ] **Step 1**: Authorized administrator logs into the official Airdata Figma Team workspace via corporate SSO.
- [ ] **Step 2**: Create a clean library file named `Airdata Design System — Core Library (v0.1.0)`.
- [ ] **Step 3**: Load the manifest importer plugin from `packages/design-system/figma/plugin/`.
- [ ] **Step 4**: Import `packages/design-system/figma/foundations/variables.json` to generate the 3 Variable Collections:
  - `DS / Primitives` (165 variables)
  - `DS / Theme` (12 variables)
  - `DS / Semantic` (160 variables across `Light` and `Dark (Provisional)` modes)
- [ ] **Step 5**: Import `packages/design-system/figma/foundations/text-styles.json` to create the 13 Airdata UI Text Styles.
- [ ] **Step 6**: Import `packages/design-system/figma/foundations/effect-styles.json` to create the 4 Elevation Effect Styles.
- [ ] **Step 7**: Run the Component Scaffold Importer using `packages/design-system/figma/components/metadata.json`.
- [ ] **Step 8**: Verify that all 23 component sets have variant counts <= 165.
- [ ] **Step 9**: Verify that the 6 Signature Aviation icons correctly display the dual-tone brand green accent layer.
- [ ] **Step 10**: Conduct side-by-side visual audit against `qa/figma-components-preview.html`.
- [ ] **Step 11**: Publish to Airdata Team Library with version label `v0.1.0-rc.1`.

For full token definitions, consult the [Architecture Blueprint](../docs/architecture.md).
