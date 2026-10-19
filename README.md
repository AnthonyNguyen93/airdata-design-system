# Airdata Design System Monorepo

Welcome to the Airdata Multi-Product Design System repository.

This repository houses the core `@airdata/design-system` package, design tokens, multi-theme contracts, accessible component library, and aviation iconography system.

---

## Repository Structure

```
├── packages/
│   └── design-system/          # Core @airdata/design-system package
│       ├── src/                # TypeScript source components & design tokens
│       ├── dist/               # Compiled CJS/TS artifacts & declaration maps
│       ├── styles.css          # Canonical single stylesheet entrypoint
│       ├── docs/               # Component & foundation specifications
│       ├── qa/                 # Automated visual galleries & Next.js 14 fixture
│       ├── scripts/            # Token compilation & audit verification suites
│       ├── README.md           # Package installation & developer quick start
│       └── CHANGELOG.md        # Version history & release notes
```

---

## Current Status

- **Foundations (01A–01H)**: Locked (Color, Typography, Spacing, Radius, Elevation, Layout, Motion).
- **Components (02A–02J)**: Locked (Buttons, Forms, Feedback, Navigation, Overlays, Table/DataTable).
- **Iconography (03A)**: Locked (27 seed icons with 6 Airdata signature aviation icons).
- **Distribution (03B)**: Private npm package configuration with single CSS entrypoint (`styles.css`).
- **Figma Sync (04A & 04B)**: Locked foundations and components sync scaffolds with deterministic contracts.
- **Release Readiness (05A)**: Release candidate packaging and integrity verified (`v0.1.0-rc.1`); candidate ready for internal evaluation.

For installation instructions, component usage, theming setup, and Next.js guidance, refer to the [Design System Package README](./packages/design-system/README.md).
For release candidate manifests and checklist, refer to the [Release Documentation](./packages/design-system/release/README.md).
