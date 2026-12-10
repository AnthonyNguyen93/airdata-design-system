# Airdata Design System — Release Notes (v0.1.0-rc.1)

**Package:** `@airdata/design-system`  
**Version:** `0.1.0`  
**Release Candidate:** `v0.1.0-rc.1`  
**Status:** `Candidate` (Pre-release packaging and audits complete; publishing pending formal gate sign-off)  
**Source Baseline Commit:** `43958450dc955f0c5c8eb0751bda8a07bec89e87`  
**Candidate Branch:** `main`

---

## 1. Executive Summary & Purpose

The **Airdata Design System (v0.1.0-rc.1)** marks the first consolidated internal baseline release candidate. It includes foundational design tokens, 42 functional React component families, 27 named icons, and Figma synchronization contracts for the original 23-module baseline. Airdata UI ships as two WOFF2 webfont files with the React package.

This candidate is targeted specifically for **internal product adoption, integration validation, and design review** across Airdata web applications and flight telemetry dashboards.

---

## 2. What v0.1.0 Contains

### A. Foundations (Phases 01A–01H)
- **Design Tokens**: Canonical 5-tier architecture (Primitives, Theme Roles, Semantic Roles, Component Tokens, Component Styles).
- **Color Scales**: Neutral palette (0–950), Airdata corporate green brand scale (`#16610E`), and semantic feedback palettes (success, warning, error, info).
- **Typography**: Airdata UI for interface and technical text. 13 locked foundation styles across Display, Heading, Body, Label, Caption, and Code scales with proportional relative line-heights.
- **Spacing & Rhythm**: Strict 4px/8px layout scale (0 to 96px).
- **Elevation & Radius**: 4 locked elevation tiers (`shadow.0` to `shadow.3`) and 7 radius tiers (`radius.0` to `radius.full`).
- **Focus Rings**: Accessible dual-ring contrast indicators (`--ds-theme-brand-focus` with 2px separation gap).

### B. Core UI Components (Phases 02A–02J)
The original 23 core modules are implemented in React with Server Component compatibility and leaf-boundary interactive declarations:
1. **Action**: `Button`, `IconButton` (loading states, icon integration, 3 size tiers).
2. **Form Controls**: `Input`, `Textarea`, `Checkbox`, `Radio`, `Switch`, `Select`, `Combobox` (W3C ARIA 1.2 compliant, keyboard-navigable autocomplete).
3. **Feedback & Status**: `Badge`, `Alert` (accessible live region roles), `Spinner`, `Progress` (determinate & indeterminate).
4. **Navigation**: `Breadcrumb`, `Tabs` (horizontal & vertical, automatic & manual activation), `Pagination` (bounded calculation architecture).
5. **Overlays**: `Tooltip` (non-modal hints), `Popover`, `Menu` (keyboard roving focus, outside click dismiss), `Dialog` modal (focus trapping, scroll locking).
6. **Data Display**: `Table` semantic HTML primitive and `DataTable` composition supporting column sorting, multi-row selection, skeleton loading states, pagination footer, and dual density contracts (`compact` & `comfortable`).

See the [component parity inventory](../../../CODE_PARITY_V1.md) and [current exports](../src/components/index.ts) for the 42-family package scope.

### C. Iconography System (Phase 03A)
- **27 Seed Icons Derived from Source**:
  - *6 Signature Aviation Icons:* `AircraftIcon`, `AirportIcon`, `RouteIcon`, `MapIcon`, `RadarIcon`, `FlightAnalyticsIcon` (featuring proprietary dual-tone brand accent layers).
  - *14 Mono Utility Icons:* `HomeIcon`, `SearchIcon`, `UserIcon`, `SettingsIcon`, `CalendarIcon`, `BellIcon`, `DownloadIcon`, `UploadIcon`, `EditIcon`, `DeleteIcon`, `CheckIcon`, `CloseIcon`, `ChevronDownIcon`, `MoreHorizontalIcon`.
  - *4 Status Icons:* `WarningIcon`, `InfoIcon`, `SuccessIcon`, `ErrorIcon`.
  - *3 DataTable Sort Target Icons:* `SortNeutralIcon`, `SortAscendingIcon`, `SortDescendingIcon`.
- **Strict Guardrails**: Mono utility and status icons suppress accents to maintain high semantic clarity.

### D. Figma Synchronization Layer (Phases 04A–04B)
- **Foundations Sync**: Deterministic variables and styles matching all 687 code tokens across 4 locked collections.
- **Components Sync**: Deterministic component manifests, property classification, variant explosion safety (<= 165 variants), and structural composition strategies.
- **Source of Truth**: Code and Tokens remain the authoritative single source of truth.

---

## 3. Package Usage & Quick Start

Install the package and peer dependencies:
```bash
npm install ./vendor/airdata-design-system-0.1.0.tgz react@18.3.1 react-dom@18.3.1
```

Import canonical stylesheet in root layout (`app/layout.tsx` or `src/main.tsx`):
```tsx
import '@airdata/design-system/styles.css';
```

Consume components with type-safety:
```tsx
import { Button, DataTable, AircraftIcon } from '@airdata/design-system';

export function Dashboard() {
  return (
    <div data-theme="airdata">
      <Button variant="primary" size="md">
        <AircraftIcon accent />
        <span>Deploy Telemetry</span>
      </Button>
    </div>
  );
}
```

---

## 4. Compatibility Matrix

### Tested Verification Environment
- **React:** `18.3.1` (PASS)
- **ReactDOM:** `18.3.1` (PASS)
- **Next.js:** `14.2.15` App Router production build (PASS)
- **TypeScript Compiler:** `5.6.2` (Target: ES2020, strict: PASS)
- **Host Runtime:** Node `v24.18.0` / npm `11.16.0` on Windows x64

### Declared Package Contract
- **React Peer:** `^18.3.0`
- **ReactDOM Peer:** `^18.3.0`
- **Package Engines:** None declared in `package.json`

### Browser & Visual Testing Baseline
- **Browser Statement:** Designed for modern evergreen browsers. Automated/component QA covers specific accessibility and rendering behaviors; exhaustive cross-browser certification has not been performed.
- **High Contrast:** Windows Forced Colors (`forced-colors: active`) covered by component QA suites.
- **Zoom Fidelity:** Layout fidelity tested up to 200% zoom without content clipping.
- **Theme Baseline:** Light mode is the current approved production baseline. Dark mode remains provisional.
- **React 19:** React 19 is not claimed or verified in 0.1.0; peer contract strictly enforces `^18.3.0`.

---

## 5. Known Limitations & Not-Yet-Supported Features

To set explicit expectations across engineering and design teams, the following items are intentionally out of scope for the `0.1.0` baseline:

1. **CommonJS Distribution**: The package distributes CommonJS modules (`dist/index.js`). Full native ESM packaging with subpath tree-shaking will be evaluated in future phases.
2. **React 19**: React 19 is not claimed or verified; peer dependencies strictly enforce `^18.3.0`.
3. **Provisional Dark Mode**: Light mode is the current approved production baseline. Dark mode remains provisional.
4. **Figma Real Publishing**: The Figma sync layer provides local contracts, JSON manifests, and plugin integration scaffolds; publishing to the live corporate Figma team library has not been executed.
5. **DataTable Complex Features**: Per Phase 02J architectural boundaries, DataTable does not support virtualized scrolling buffers, column drag reordering, column resizing, inline cell editing, grouped multi-level headers, tree grids, pivot tables, or multi-column sorting.
6. **Registry Status**: The package is packaged into an audited tarball (`airdata-design-system-0.1.0.tgz`), but not yet published to an external npm registry.

---

## 6. Release Candidate Identity & Approval Gates

- **Version Decision**: Maintained at `0.1.0` (pre-1.0 development cycle).
- **Candidate Tag**: `v0.1.0-rc.1`
- **Current Status**: `candidate`

| Approval Gate | Status | Evaluator / Evidence |
|---|---|---|
| **Technical & Tests** | **PASS** | 26 build and verification commands passed |
| **SSR & Next.js 14** | **PASS** | Clean Next.js 14.2.15 App Router production build succeeded |
| **Figma Sync & Drift** | **PASS** | 175 component assertions and 112 foundation assertions passed |
| **Package Hygiene** | **PASS** | `npm pack` audited 899 entries, including the Airdata UI webfonts and license |
| **Publishing Approval** | **PENDING** | Awaiting stakeholder review and registry access sign-off |
