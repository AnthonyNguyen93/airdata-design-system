# Airdata Design System Monorepo

[Tài liệu bàn giao chung](./handoff/README.md) · [Hướng dẫn sử dụng file Figma](./packages/design-system/docs/airdata-v1-guide.md)

Gói web dùng **Airdata UI** cho cả giao diện và chữ kỹ thuật. Import `@airdata/design-system/styles.css` để trình duyệt nạp hai webfont WOFF2 đi kèm gói. Hướng dẫn cài gói, kiểm tra SHA-256 và bộ font Figma nằm trong tài liệu bàn giao ở trên.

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

- **Foundations (01A–01H)**: Current token baseline for color, typography, spacing, radius, elevation, layout and motion.
- **Components (02A–02J)**: Locked (Buttons, Forms, Feedback, Navigation, Overlays, Table/DataTable).
- **Iconography (03A)**: React exports 27 named icons, including six signature aviation icons. The working Figma catalog contains 200 symbols in three styles.
- **Distribution (03B)**: Private npm package configuration with single CSS entrypoint (`styles.css`).
- **Figma Sync (04A & 04B)**: Locked foundations and components sync scaffolds with deterministic contracts.
- **Release Readiness (05A)**: Release candidate packaging and integrity verified (`v0.1.0-rc.1`); candidate ready for internal evaluation.

For installation instructions, component usage, theming setup, and Next.js guidance, refer to the [Design System Package README](./packages/design-system/README.md).
For release candidate manifests and checklist, refer to the [Release Documentation](./packages/design-system/release/README.md).
