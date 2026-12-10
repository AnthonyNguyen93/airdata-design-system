# Airdata Design System — System Glossary & Lexicon

This glossary defines the authoritative technical and design terminology used across the Airdata Design System (`@airdata/design-system`).

---

## A
- **Accent Property (`accent`)**: A boolean prop on the `Icon` component strictly restricted to the 6 Signature Aviation icons. When `true`, it renders a dual-tone forest green (`#16610E`) accent layer alongside the standard stroke.
- **Airdata Forest Green**: The primary brand color (`#16610E`, `--ds-color-primary-600`), optimized for high-visibility telemetry interfaces and WCAG 2.1 AA contrast compliance (> 4.5:1) against white surfaces.
- **Alert**: A prominent contextual notification container used to surface critical flight notices, warnings, and system status updates.

## B
- **Badge**: A compact, pill-shaped metadata tag used to indicate categorical statuses (e.g., `airborne`, `holding`, `maintenance`).
- **Breakpoint Tokens**: Named viewport threshold values (`Base: 0px`, `md: 768px`, `lg: 1024px`) used for responsive layout grids and container media queries.

## C
- **Cartesian Variant Matrix**: An anti-pattern in design systems where every possible permutation of size, variant, state, icon, and density is generated as an individual Figma variant. Airdata enforces a maximum variant limit of <= 165 per set to prevent file degradation.
- **CommonJS (CJS)**: The official distribution module format of `@airdata/design-system` v0.1.0 (`dist/index.js`), using synchronous `require()` and `module.exports`.
- **Component Tokens (Tier 3)**: Scoped CSS custom properties (`--ds-<component>-*`) that map directly to semantic tokens. The original Figma component mapping covers 23 modules.

## D
- **DataTable**: An enterprise data grid primitive supporting sortable columns, row selection, pagination, loading skeletons, and strict dual-density display. Advanced spreadsheet features (virtualization, column drag-resize, inline editing) are explicitly out of scope.
- **Density Contract**: The strict visual spacing contract for tabular data displays. In Airdata, only two modes are valid: `compact` (6px cell padding) and `comfortable` (12px cell padding). Terms such as `normal` or `relaxed` are invalid.
- **Deterministic Source Fingerprint**: A cryptographic SHA-256 hash computed over source code, tokens, or Figma manifest files to detect architectural drift and ensure reproducible generation.
- **Dialog**: An accessible modal overlay window that traps keyboard focus, dims background content with a backdrop, and requires user acknowledgment.

## E
- **Elevation Tiers**: The 4 standardized depth layers (`elevation-1` through `elevation-4`) combining ambient blur shadows and directional key shadows.

## F
- **Figma Synchronization Layer**: The automated mapping pipeline (Phases 04A and 04B) that generates Figma Variable Collections and Component Manifests from code tokens.
- **Forced Colors Mode**: A Windows accessibility feature (`@media (forced-colors: active)`) that overrides page colors with high-contrast system palettes. Airdata components use CSS system color keywords to guarantee legibility under forced colors.

## H
- **Hydration Boundary**: The boundary in React Server Components where server-rendered HTML is activated with client-side event listeners via the `'use client'` directive.

## I
- **IconButton**: An accessible wrapper around an interactive icon element, requiring a mandatory `aria-label` to provide screen-reader accessibility.
- **Iconography System**: 27 locked seed icons designed on a 24×24 pixel grid with a 2px stroke width, rounded caps, and rounded joins.

## L
- **Light Mode Baseline**: The currently approved and certified production visual theme for all Airdata applications.
- **Local Tarball Workflow**: The audited installation mechanism for `@airdata/design-system` (using `npm pack` and `airdata-design-system-0.1.0.tgz`) that avoids public registry exposure.

## M
- **Mono Utility Icons**: 14 general-purpose navigational and utility icons (`HomeIcon`, `SearchIcon`, `SettingsIcon`, etc.) that are strictly monochrome and do not allow the `accent` prop.

## P
- **Package-Root Stylesheet**: The single precompiled CSS artifact emitted at the root of the package as `styles.css` and imported via `@airdata/design-system/styles.css`.
- **Primitive Tokens (Tier 1)**: Raw, context-agnostic design values including color hex codes, pixel font sizes, line heights, spacing increments, and radius values.
- **Provisional Dark Mode**: Dark mode semantic tokens defined under `[data-color-scheme="dark"]`. Classified as provisional until full multi-application visual QA is signed off.

## R
- **Release Candidate (RC)**: A pre-release package build (`v0.1.0-rc.1`) that has passed all automated technical gates and packaging audits, pending formal executive authorization for publishing and git tagging.

## S
- **Airdata UI**: The primary corporate typography family for Airdata web products (`'Airdata UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif`).
- **Semantic Tokens (Tier 2)**: Design tokens that assign visual intent to raw primitives (e.g., `text.primary`, `surface.canvas`, `border.focus`).
- **Signature Aviation Icons**: 6 proprietary icons (`AircraftIcon`, `AirportIcon`, `RouteIcon`, `MapIcon`, `RadarIcon`, `FlightAnalyticsIcon`) featuring distinctive aviation motifs and dual-tone brand green accent layers.
- **Sort Target Icons**: The three official icons used for DataTable column sorting: `SortNeutralIcon`, `SortAscendingIcon`, and `SortDescendingIcon`.
- **Structural Composition**: The architectural pattern of building complex components (like `DataTable` or `Dialog`) by nesting specialized subcomponents (slots) rather than expanding monolithic variant matrices.
- **Subpath Exports**: Explicit package entrypoints defined in `package.json` (`.`, `./styles.css`, `./tokens`, `./icons`) that allow modular importing without leaking internal compiler directories.

## T
- **Token Cascade**: The unidirectional flow of design decisions from Tier 1 (Primitives) through Tier 2 (Semantics) to Tier 3 (Components).

## U
- **Unpublished Candidate**: The official status of `@airdata/design-system` v0.1.0, indicating that while all code, packaging, and QA audits are complete, the package has not been pushed to any public or private npm registry.

For procedural guidance on changing token definitions, see [Governance](governance.md).
