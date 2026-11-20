# Airdata Design System — Figma Foundations Sync Kit (Phase 04A)

This directory contains the machine-readable synchronization manifests, mapping documentation, and architectural bridges connecting the **Airdata Design System code tokens** to Figma Variables, Text Styles, and Effect Styles.

---

## 1. Core Principle: Code as Single Source of Truth

```
┌────────────────────────────────────────────────────────┐
│   CANONICAL SOURCE OF TRUTH: CODE DESIGN TOKENS        │
│   (packages/design-system/src/tokens/**/*.json)         │
└──────────────────────────┬─────────────────────────────┘
                           │
                 Deterministic Compiler
             (build-figma-foundations.js)
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│            FIGMA FOUNDATIONS SYNC KIT                  │
│   - figma/foundations/variables.json                   │
│   - figma/foundations/text-styles.json                 │
│   - figma/foundations/effect-styles.json               │
│   - figma/foundations/metadata.json                    │
│   - figma/generated/figma-foundations-manifest.json    │
└──────────────────────────┬─────────────────────────────┘
                           │
                Local Plugin / Sync Importer
                   (figma/plugin/code.js)
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│             PUBLISHED FIGMA UI LIBRARY                 │
│   - Variables: DS / Primitives, DS / Theme, Semantic   │
│   - Styles: Typography (13), Elevations (4)            │
│   - Layout & Grid Metadata                             │
└────────────────────────────────────────────────────────┘
```

> [!IMPORTANT]
> **Figma is NEVER an independent source of truth.**  
> Foundational values must never be manually altered or invented in Figma. If a designer alters a foundational variable or style directly on the Figma canvas, the next automated synchronization pass will detect the drift and overwrite the value to restore code parity.

---

## 2. Sync Ownership Policy

To avoid bidirectional drift and maintain strict architectural discipline across cross-functional teams, ownership is divided explicitly:

| Domain | Owner | Governance Rule |
|---|---|---|
| **Primitive Values** (colors, dimensions, radius, borders, durations) | **Code-Owned** | Read-only in Figma; generated strictly from `src/tokens/primitives/`. |
| **Theme / Brand Roles** (primary green `#16610E`, hover, focus, radius contracts) | **Code-Owned** | Locked to confirmed Airdata theme mapping in `src/tokens/themes/airdata.json`. |
| **Semantic Tokens** (text, surface, border, action, feedback) | **Code-Owned** | Light and Dark mode values strictly derived from `src/tokens/semantic/` and `src/tokens/themes/dark-mode.json`. |
| **Typography Definitions** (font sizes, weights, line heights, letter spacing) | **Code-Owned** | Generated as 13 locked Figma Text Styles. |
| **Elevation Shadows** (shadow levels 0, 1, 2, 3) | **Code-Owned** | Generated as 4 locked Figma Effect Styles. |
| **Canvas Organization** (frames, pages, section dividers, documentation notes) | **Figma-Owned** | Designers freely arrange canvas layout, artboard structures, and showcase groupings. |
| **Component Showcase Layout** | **Figma-Owned** | Visual presentations of components and documentation card arrangements on canvas. |
| **Component & Variant Naming** | **Shared / Mapped** | Mapped 1:1 between Figma component variants and React component props (Phase 04B). |
| **Icon Naming** | **Shared / Mapped** | PascalCase component names (e.g., `AircraftIcon`, `AirportIcon`) match Figma symbol names. |

---

## 3. Figma Variable Collections & Modes

The system organizes Figma variables into three distinct collections that mirror the token tier cascade without flattening:

### A. `DS / Primitives`
- **Modes:** Single mode only (`Value`).
- **Variable Types:**
  - `COLOR`: Brand green ramp (`Green 50`–`900`), Neutral slate ramp (`0`–`950`), Feedback ramps (`Emerald`, `Amber`, `Rose`, `Sky`, `Indigo`).
  - `FLOAT`: Spacing (`0`–`96px`), Radius (`0`–`16px` and `Full`), Border widths (`0`–`2px`), Motion durations (`0`–`300ms`), Breakpoints (`768px`, `1024px`), Opacity (`0`–`1.0`).
- **Controlled Radius Full Convention:** In Figma Variables, radius values must be numeric (`FLOAT`). As defined in `radius.json`, `radius.full` is mapped to **`9999`**, which creates standard pill or circular caps across all aspect ratios in Figma.

### B. `DS / Theme`
- **Modes:** Single mode only (`Airdata`).
- **Brand Role Aliasing:**
  - `Brand / Primary` → Aliases `Primitive / Color / Brand / Airdata / Green` (`#16610E`)
  - `Brand / Primary Hover` → Aliases `Primitive / Color / Brand / Airdata / Green 800` (`#10470A`)
  - `Brand / Primary Active` → Aliases `Primitive / Color / Brand / Airdata / Green 900` (`#0A2E06`)
  - `Brand / Primary Subtle` → Aliases `Primitive / Color / Brand / Airdata / Green 50` (`#E8F5E5`)
  - `Brand / Primary Border` → Aliases `Primitive / Color / Brand / Airdata / Green 300` (`#77C265`)
  - `Brand / On Primary` → Aliases `Primitive / Color / Neutral / 0` (`#FFFFFF`)
  - `Brand / Focus` → Aliases `Primitive / Color / Brand / Airdata / Green` (`#16610E`)
- **Theme Radius Roles:**
  - `Radius / None` → Aliases `Primitive / Radius / 0` (`0px`)
  - `Radius / Sm` → Aliases `Primitive / Radius / 4` (`4px`)
  - `Radius / Md` → Aliases `Primitive / Radius / 8` (`8px`)
  - `Radius / Lg` → Aliases `Primitive / Radius / 12` (`12px`)
  - `Radius / Full` → Aliases `Primitive / Radius / Full` (`9999px`)
- *Note:* Do NOT create unapproved product brands or fictional themes. Only the confirmed Airdata theme is exported.

### C. `DS / Semantic`
- **Modes:**
  - **`Light`** (Approved production baseline)
  - **`Dark (Provisional)`** (Architectural demonstration; NOT an approved production theme)
- **Alias Integrity:** Semantic tokens alias brand or primitive tokens wherever possible (e.g., `Semantic / Color / Action / Primary / Default` aliases `Theme / Brand / Primary`).
- All dark mode mappings are explicitly tagged with `"status": "provisional"`.

---

## 4. Typography: Figma Text Styles

Figma Variables do not support composite typography styles (font family + size + weight + line height + letter spacing). Therefore, typography is exported as **13 Figma Text Styles**:

1. `Typography / Display / Lg` (48px / 60px / Bold / -0.48px)
2. `Typography / Heading / Xl` (32px / 40px / Bold / -0.32px)
3. `Typography / Heading / Lg` (24px / 33px / Semibold / 0px)
4. `Typography / Heading / Md` (20px / 27.5px / Semibold / 0px)
5. `Typography / Heading / Sm` (16px / 22px / Semibold / 0px)
6. `Typography / Body / Lg` (18px / 29.3px / Regular / 0px)
7. `Typography / Body / Md` (16px / 24px / Regular / 0px)
8. `Typography / Body / Sm` (14px / 21px / Regular / 0px)
9. `Typography / Label / Lg` (16px / 20px / Medium / 0px)
10. `Typography / Label / Md` (14px / 17.5px / Medium / 0px)
11. `Typography / Label / Sm` (12px / 15px / Medium / 0px)
12. `Typography / Caption` (12px / 18px / Regular / 0px)
13. `Typography / Code` (14px / 21px / Regular / Airdata UI / 0px)

### Font Availability Contract
- **Locked Font:** **Airdata UI** is the locked production typeface for all sans-serif text roles; **Airdata UI** / SFMono is locked for code.
- **Desktop vs. Browser Figma:** Figma Desktop accesses local system fonts directly. Browser Figma requires the Figma Font Helper daemon.
- **Fail-Stop Policy:** Sync contract requires Airdata UI availability and prohibits silent font substitution. Local plugin scaffold implements planned fail-stop behavior (using `figma.loadFontAsync` with explicit abort/error notification), but live Figma runtime verification will occur when the plugin is executed within Figma.

---

## 5. Effect Styles (Elevations)

Elevation levels are parsed from `src/tokens/primitives/elevation.json` into Figma drop-shadow effects:

- `Effect / Elevation / 0`: Zero elevation (flat surface reset).
- `Effect / Elevation / 1`: Low elevation subtle lift (2 drop-shadow layers).
- `Effect / Elevation / 2`: Medium elevation floating lift (2 drop-shadow layers).
- `Effect / Elevation / 3`: High elevation modal lift (2 drop-shadow layers).

---

## 6. Layout & Motion Classifications

Not all web layout or animation concepts translate into Figma scalar variables:

- **Breakpoints:**
  - `Base` (0px) → `representation: documentation`, `usageMetadata: ["mobile-first-baseline"]` (mobile canvas layout guide baseline).
  - `md` (768px) → `representation: variable` (`Primitive / Breakpoint / Md`), `usageMetadata: ["responsive-breakpoint"]`.
  - `lg` (1024px) → `representation: variable` (`Primitive / Breakpoint / Lg`), `usageMetadata: ["responsive-breakpoint"]`.
- **Gutters:**
  - `compact` (16px), `default` (24px), `wide` (32px) → `representation: variable` (`Semantic / Layout / Gutter / *`), `usageMetadata: ["layout-grid-gutter"]`.
- **Grids:**
  - 4, 8, and 12-column grids → `representation: documentation`, `usageMetadata: ["figma-layout-grid"]` (presets for Figma frame grids).
- **Containers:**
  - `fluid`, `80rem` (1280px), `65ch` → `representation: documentation`, `usageMetadata: ["frame-constraints"]` (Figma frame max-width guides).
- **Motion Durations:**
  - 0ms, 100ms, 200ms, 300ms → `representation: variable` (`Primitive / Motion / Duration / *`) for smart-animate prototyping.
- **Motion Easings:**
  - `cubic-bezier(...)` → `representation: documentation`, `usageMetadata: ["transition-timing-function"]` (Figma transition curve parameters).
---

## 7. Relationship to W3C DTCG Format

The repository already generates `dist/figma/figma-variables.json` conforming to the W3C Design Tokens Community Group (DTCG) exchange format.

- `dist/figma/figma-variables.json`: Raw DTCG JSON export containing all token definitions for generic token tooling.
- `figma/foundations/`: Figma-specific mapping layer that resolves alias chains, translates dot-notation to human-readable slash naming (`Semantic / Color / Text / Primary`), configures multi-mode collections (`Light` / `Dark (Provisional)`), and computes exact typography and shadow structures required by the Figma Plugin API.

---

## 8. Drift Detection Contract

Each generated manifest includes a `sourceFingerprint` (SHA-256 hash) computed over all source token files:

```bash
# Verify foundations integrity and drift:
node scripts/verify-figma-foundations.js
```

The verification script detects:
1. Deleted source tokens.
2. Renamed source tokens.
3. Changed token values.
4. Changed alias targets.
5. Unmapped new tokens added to `src/tokens/`.
6. Generation non-determinism.

---

## 9. Phase 04B Component Mapping (Completed)

Phase 04B establishes the deterministic component mapping layer from production code and tokens into Figma component sets:

- Location: `figma/components/`
  - `components.manifest.json`: Authoritative 23-component catalog and property definitions
  - `properties.json`: Full classification (VARIANT, BOOLEAN, TEXT, INSTANCE_SWAP, DOCUMENTATION_ONLY)
  - `variants.json`: Controlled variant matrices obeying the Variant Explosion Rule
  - `bindings.json`: 687 component token bindings mapped to Figma variables and layer properties
  - `accessibility.json`: Component accessibility metadata and behavioural contracts
  - `metadata.json`: High-level sync summary and seed icon catalog (27 icons)
  - `mapping.md`: Human-readable Code ↔ Figma bridge document

```bash
# Build component sync manifests:
node scripts/build-figma-components.js

# Verify component mapping integrity:
node scripts/verify-figma-components.js
```

