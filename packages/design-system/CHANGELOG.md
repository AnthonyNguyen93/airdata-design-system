# Changelog

All notable changes to `@airdata/design-system` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - Core Baseline

### Added
- **Foundations (01A–01H)**: Canonical token architecture (primitives, semantic roles, multi-product theme roles, component-scoped contracts) with zero-dependency compiler. Normalized Light Mode neutral palette (0–950), Airdata corporate green brand scale, typography scale with relative line heights, 4px/8px spatial rhythm, radius, elevation shadows, responsive breakpoints, and high-contrast dual-ring focus-visible indicators.
- **Core Controls (02B)**: `Button` and `IconButton` with loading states, spinner integration, size hierarchy (`sm`, `md`, `lg`), and polymorphic `asChild` support.
- **Form Components (02C, 02D, 02E, 02F)**: `Input`, `Textarea`, `Checkbox`, `Radio`, `Switch`, `Select`, and `Combobox` (autocomplete, keyboard navigation, live filtering, and ARIA 1.2 combo contracts) sharing `FieldShell` and `SelectionShell` architectures.
- **Feedback & Status (02G)**: `Badge`, `Alert`, `Spinner`, and `Progress` (determinate & indeterminate) with semantic color token mappings.
- **Navigation (02H)**: `Breadcrumb`, `Tabs` (automatic & manual activation, horizontal & vertical orientations), and `Pagination` with accessible item range calculators.
- **Overlay Components (02I)**: `Tooltip`, `Popover`, `Menu`, and `Dialog` modal with focus trapping, outside pointer dismissal, escape key handling, and body scroll locking.
- **Data Display (02J)**: Semantic `Table` primitive and high-level `DataTable` composition supporting generic columns, controlled/uncontrolled sorting, row selection (individual & select-all), indeterminate states, pagination integration, loading skeletons, and dual row density contracts (`compact` and `comfortable`).
- **Iconography System (03A)**: 27 seed SVG icons on canonical 24×24 grid with 2px stroke and round caps/joins. 6 proprietary Airdata Signature aviation icons (`Aircraft`, `Airport`, `Route`, `Map`, `Radar`, `FlightAnalytics`) featuring controlled brand accent layer, strict mono/status accent suppression, and universal Server Component purity.
- **Developer Experience & Distribution (03B)**: Canonical `@airdata/design-system/styles.css` single entrypoint, private npm package configuration, clean exports map, TypeScript declarations, and Next.js 14 App Router integration.
- **Figma Foundations Sync (04A)**: Deterministic synchronization of all 687 tokens across 4 locked Figma collections (`DS / Primitives`, `DS / Theme`, `DS / Semantic`, `DS / Component Tokens`), 13 text styles, and 4 effect styles.
- **Figma Components Sync (04B)**: Deterministic mapping layer connecting 23 public components, property classifications, variant explosion caps (<= 165 variants), structural composition strategies, seed icon swaps, and component-specific accessibility contracts.
- **Release Readiness (05A)**: Packaging and audit for release candidate `v0.1.0-rc.1`. Includes release manifest, compatibility matrix (React 18.3.x, Next.js 14.2.x, TypeScript 5.6.x), clean tarball consumer verification, release checklist, and deterministic verification verifier.
