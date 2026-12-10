# Airdata Design System — System Architecture Blueprint

This document specifies the technical architecture of the Airdata Design System (`@airdata/design-system`). It details the token cascading model, component layer structure, package distribution strategy, and fundamental architectural guardrails.

For practical setup instructions, refer to [Developer Onboarding](../handoff/developer-onboarding.md) or [Designer Onboarding](../handoff/designer-onboarding.md).

---

## 1. 5-Tier System Architecture

The design system is structured into five distinct, unidirectional layers:

```mermaid
graph TD
    Tier1["Tier 1: Primitive Tokens<br/>(Raw values: Palette, Font Scales, Spacing, Radius, Elevations, Motion)"] --> Tier2["Tier 2: Semantic Tokens<br/>(Intent-driven: Surface, Text, Border, Status, Brand Green #16610E)"]
    Tier2 --> Tier3["Tier 3: Component Tokens & CSS Variables<br/>(Scoped --ds- variables for 23 Component Families)"]
    Tier3 --> Tier4["Tier 4: Production React Components<br/>(TypeScript, Semantic HTML, WAI-ARIA, Keyboard Navigation)"]
    Tier4 --> Tier5["Tier 5: Distribution & Tooling<br/>(CommonJS Tarball, Package-root styles.css, Figma Sync Layer)"]
```

### Tier 1: Primitive Design Tokens (`src/tokens/primitives/`)
- **Colors**: Palettes covering Neutral (Slate 0–950), Primary (Airdata Forest Green), Accent (Sky Blue), Success, Warning, Error, and Info.
- **Typography**: Self-hosted font stack led by **Airdata UI** (`'Airdata UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif`), paired with strict font-size, line-height, and font-weight scales.
- **Spacing**: 14-step geometric scale spanning from `0px` to `96px` (`0`, `2`, `4`, `8`, `12`, `16`, `20`, `24`, `32`, `40`, `48`, `64`, `80`, `96`).
- **Border Radius**: 7-step geometric radius tokens from `0px` (`none`) to `9999px` (`full`), featuring standard application values `2px` (`xs`), `4px` (`sm`), `8px` (`md`), `12px` (`lg`), `16px` (`xl`), and `Full: 9999px`.
- **Elevation**: 4 locked elevation tiers (`shadow.0` to `shadow.3`) combining soft ambient drop shadows and discrete key highlights.
- **Motion**: Standard durations (`0ms`, `100ms`, `200ms`, `300ms`) and cubic-bezier easing curves (`standard`, `decelerate`, `accelerate`).

### Tier 2: Semantic Tokens (`src/tokens/semantic/`)
- **Visual Meaning**: Maps raw primitives to semantic roles: `surface.default`, `surface.subtle`, `text.primary`, `text.secondary`, `border.default`, `border.focus`, and interactive state modifiers (`hover`, `active`, `disabled`).
- **Theme Baseline**: **Light mode is the approved production baseline.**
- **Provisional Dark Mode**: Dark scheme semantic tokens are authored under `[data-color-scheme="dark"]` but remain classified as *provisional* until comprehensive multi-app dark QA is signed off.
- **High-Contrast Support**: Targets Windows Forced Colors (`@media (forced-colors: active)`) using standard CSS system color keywords (`Canvas`, `CanvasText`, `Highlight`, `ButtonText`).

### Tier 3: Component Tokens (`src/tokens/components/`)
- The original 23-module Figma sync baseline uses isolated component token contracts. See the [current package inventory](../CODE_PARITY_V1.md) for the wider React scope.
- Component tokens inherit from semantic tokens via CSS custom property aliases (e.g., `--ds-button-primary-bg: var(--ds-color-primary-600)`).
- Strict namespacing prevents style leakage: every CSS variable begins with `--ds-`.

### Tier 4: Production React Components (`src/components/`)
- Authored in strict TypeScript (`.tsx`) targeting React 18.3.x.
- Clean semantic HTML structure (`<button>`, `<dialog>`, `<table>`, `<input>`, `<nav>`).
- Full keyboard accessibility and WAI-ARIA conformance built into component internals.
- Interactive components implement defensive state management (focus retention, escape key listeners, outside click detection).

### Tier 5: Distribution & Tooling Layer
- **Package Distribution**: CommonJS module build (`dist/index.js`, `dist/index.d.ts`).
- **Unified Stylesheet**: Single precompiled stylesheet emitted at package-root `styles.css`.
- **Figma Synchronization Layer**: Deterministic token and component mappings exported to `figma/foundations/` and `figma/components/`.

---

## 2. Locked Figma Foundation Architecture (Phase 04A Baseline)

The foundation sync kit maps design tokens into canonical Figma structures verified by automated audits:

| Category | Figma Structure | Count | Details |
|---|---|---|---|
| **Primitives Collection** | `DS / Primitives` | **165 variables** | Single mode (`Value`). Colors, Spacing (14 steps), Radius (7 steps), Borders (3 steps), Breakpoints (3 steps). |
| **Theme Collection** | `DS / Theme` | **12 variables** | Single mode (`Airdata`). Brand identity roles (`#16610E`), theme radii (`Radius / Sm`, `Radius / Md`, etc.). |
| **Semantic Collection** | `DS / Semantic` | **160 variables** | **2 modes**: `Light` and `Dark (Provisional)`. Evaluates to 320 mode assignments across 160 unique variables. |
| **Typography Styles** | Figma Text Styles | **13 styles** | Airdata UI hierarchy (`Display / Lg`, `Heading / Xl..Sm`, `Body / Lg..Sm`, `Label / Lg..Sm`, `Caption`, `Code`). |
| **Elevation Styles** | Figma Effect Styles | **4 styles** | Levels 0–3 (`Effect / Elevation / 0..3`). Elevation 0 is explicit flat reset; Levels 1–3 use 2 calibrated shadows. |
| **Manifest Total** | `figma-foundations-manifest.json` | **514 items** | 165 primitives + 12 theme + 320 semantic mode items + 13 text styles + 4 effect styles = 514. |

---

## 3. Technical Decisions & Rationale

| Decision | Selected Strategy | Rationale & Alternatives Considered |
|---|---|---|
| **Styling Engine** | Vanilla CSS + CSS Custom Properties | **Zero runtime overhead.** Eliminates JS runtime cost, ensures compatibility with Next.js Server Components, and prevents CSS-in-JS hydration mismatches. Tailwind was rejected to maintain strict proprietary token boundaries. |
| **Module Format** | CommonJS Only (`dist/index.js`) | Matches verified consumer baseline across internal Airdata toolchains. Misleading `module` / fake ESM claims were removed in Phase 03B to prevent duplicate runtime singletons. Native ESM distribution is planned for a subsequent minor release. |
| **Public Stylesheet** | Package-root `styles.css` | Emitting `styles.css` at the package root allows consumers to write `import '@airdata/design-system/styles.css'` cleanly without referencing internal compiler folders like `dist/`. |
| **Typography Family** | Airdata UI Primary | Airdata UI is the locked corporate font family for Airdata enterprise operations. Both webfonts are served from the installed package. The Code role also uses Airdata UI. |
| **Brand Primary Green** | `#16610E` (`--ds-color-primary-600`) | Distinctive aviation operations green providing optimal WCAG AA contrast ratio (> 4.5:1) against white surfaces. |
| **Complex Component Architecture** | Structural Composition | Complex components (`DataTable`, `Dialog`) use nested subcomponents rather than Cartesian variant explosion matrices in Figma, capping variant complexity at <= 165 variants per component set. |

---

## 4. Package Contract Architecture

The package contract defined in `packages/design-system/package.json` is locked and verified:

```json
{
  "name": "@airdata/design-system",
  "version": "0.1.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "style": "styles.css",
  "files": [
    "dist",
    "styles.css",
    "README.md",
    "CHANGELOG.md"
  ],
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "./styles.css": "./styles.css",
    "./tokens": {
      "types": "./dist/ts/tokens.d.ts",
      "default": "./dist/ts/tokens.js"
    },
    "./icons": {
      "types": "./dist/components/Icon/index.d.ts",
      "default": "./dist/components/Icon/index.js"
    }
  },
  "peerDependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0"
  }
}
```

### Truthful Export Conditions
- **No `module` field**: CommonJS is the sole distributed format in `0.1.0`.
- **Package-root stylesheet**: `./styles.css` resolves directly to `./styles.css`.
- **Token declarations**: `./tokens` resolves to compiled tokens in `./dist/ts/tokens.*`.
- **Icon declarations**: `./icons` resolves to `./dist/components/Icon/index.*`.

---

## 5. Density Contract Architecture

For tabular data surfaces, Airdata enforces an explicit, dual-density contract:

```typescript
export type TableDensity = 'compact' | 'comfortable';
```

- **`comfortable` (default)**: Standard padding on cells; designed for primary inspection dashboards and general data exploration.
- **`compact`**: Dense padding on cells; engineered for high-density flight operations consoles where maximizing visible rows without scroll is critical.
- **Strict Boundary**: Terms such as `normal`, `relaxed`, or `standard` are **invalid** and rejected by TypeScript.

---

## 6. Architectural Out-of-Scope Boundaries

Per Phase 02J architectural decisions, the following capabilities are explicitly out of scope for the core `0.1.0` baseline:
1. **Virtual Scrolling Buffers**: DataTable renders semantic HTML table rows directly; virtualization must be handled via container integration if required for massive datasets.
2. **Column Reordering & Drag-and-Drop**: Fixed layout contracts prevent accidental layout mutation in mission-critical cockpits.
3. **Inline Cell Editing**: Table components are presentation-first; editing requires form modal compositions.
4. **Grouped Multi-Level Headers & Pivot Grids**: Outside the scope of standard tabular views.

For component specifications, continue to the [Component Catalog](component-catalog.md).
