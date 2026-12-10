# Airdata Design System

Production-grade, token-driven, accessible React design system for Airdata multi-product aviation suites and operations platforms.

[![License](https://img.shields.io/badge/license-UNLICENSED%20(Private)-gray.svg)](./package.json)
[![Version](https://img.shields.io/badge/version-0.1.0-green.svg)](./package.json)

---

## Overview

`@airdata/design-system` provides enterprise UI components, an aviation signature iconography system, and design tokens structured around a deterministic 5-tier architecture. It is authored in pure TypeScript with zero runtime CSS-in-JS overhead, emitting vanilla CSS Custom Properties, verified for Node SSR and Next.js 14+ App Router environments.

---

## Installation

From the repository root, build the package and create the tarball:

```bash
npm ci
npm run build --workspace @airdata/design-system
cd packages/design-system
npm pack
```

Then install the tarball in the consuming application:

```bash
npm install /path/to/airdata-design-system-0.1.0.tgz react@18.3.1 react-dom@18.3.1
```

### Peer Dependencies
- `react`: `^18.3.0`
- `react-dom`: `^18.3.0`

---

## Quick Start

### 1. Import Canonical Stylesheet
Import the stylesheet in your application's root entry point (for example, `src/main.tsx` in Vite or `app/layout.tsx` in Next.js). The stylesheet loads Airdata UI from the package for interface and technical text. If serving static CSS directly, deploy the sibling `fonts/` directory with it.

```tsx
import '@airdata/design-system/styles.css';
```

### 2. Apply Theme Attribute
Attach the `data-theme="airdata"` attribute to your `<html>` or container root:

```html
<!DOCTYPE html>
<html lang="en" data-theme="airdata">
  <body>
    <!-- Product application -->
  </body>
</html>
```

### 3. Consume Components & Icons
Import production components and icons directly from the root package:

```tsx
import * as React from 'react';
import {
  Button,
  DataTable,
  AircraftIcon,
  SearchIcon,
} from '@airdata/design-system';

export function FleetOverview() {
  return (
    <section>
      <h1>Airdata Operations</h1>
      <Button variant="primary" size="md">
        <AircraftIcon accent />
        <span>Deploy Aircraft</span>
      </Button>
    </section>
  );
}
```

---

## Single CSS Entrypoint (`styles.css`)

All token variables, multi-theme contracts, feedback roles, and component styles are bundled into a single canonical stylesheet:

```tsx
import '@airdata/design-system/styles.css';
```

### Deterministic 5-Tier Layer Ordering
The stylesheet guarantees deterministic CSS custom property evaluation without specificity conflicts:
1. **Tier 1 — Primitives**: Base color scales, 4px/8px spatial rhythm, font families, radius, durations, easing curves.
2. **Tier 2 — Theme Roles**: Product identity bindings (`theme.brand.primary = #16610E`), multi-theme contracts, and dark scheme overrides.
3. **Tier 3 — Semantic Roles**: Intent-driven variables (`--ds-color-surface-default`, `--ds-color-text-primary`, `--ds-color-text-error`).
4. **Tier 4 — Component Tokens**: Component-scoped contracts (`--ds-component-button-primary-bg`, `--ds-component-table-header-bg`).
5. **Tier 5 — Component Styles**: Production component classes (`.ds-button`, `.ds-data-table`, `.ds-icon`).

---

## Theme Setup & Dark Mode

The design system supports dynamic product theming and dark color schemes via DOM data attributes:

```html
<!-- Default Airdata Corporate Theme (Light) -->
<html data-theme="airdata">

<!-- Airdata Corporate Theme (Dark Scheme) -->
<html data-theme="airdata" data-color-scheme="dark">

<!-- Multi-Product Themes -->
<html data-theme="product-a">
<html data-theme="product-b">
```

---

## Component Imports

All production components and icons are statically organized and exported from the package root:

> [!NOTE]
> Package exports are statically structured without runtime registries. While modern bundlers can optimize unused imports where CommonJS dead-code elimination is supported, CSS side effects are explicitly preserved. Dedicated ESM packaging for stronger tree-shaking guarantees can be evaluated in future phases if required.

```tsx
import {
  // Core Controls
  Button,
  IconButton,
  // Forms & Selection
  Input,
  Textarea,
  Checkbox,
  Radio,
  Switch,
  Select,
  Combobox,
  // Feedback & Status
  Badge,
  Alert,
  Spinner,
  Progress,
  // Navigation
  Breadcrumb,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsPanel,
  Pagination,
  // Overlays & Floating
  Tooltip,
  Popover,
  Menu,
  Dialog,
  // Data Display
  Table,
  DataTable,
} from '@airdata/design-system';
```

---

## Iconography System

The [Figma icon catalog](https://www.figma.com/design/MMpjP9AnveDuv43uqRxMsQ/?node-id=4268-1449) contains 200 symbols with three styles. Check the named React exports before importing a symbol.

The React package ships **27 seed icons** on a canonical 24×24 grid with 2px rounded outlines:

```tsx
import {
  Icon,
  // Signature Aviation Icons (Support Brand Accent)
  AircraftIcon,
  AirportIcon,
  RouteIcon,
  MapIcon,
  RadarIcon,
  FlightAnalyticsIcon,
  // Mono Utility Icons (Accent Suppressed)
  SearchIcon,
  HomeIcon,
  SettingsIcon,
  UserIcon,
  // Status Icons (Semantic Tone Protected)
  SuccessIcon,
  WarningIcon,
  ErrorIcon,
  InfoIcon,
} from '@airdata/design-system';
```

### Usage Patterns

#### 1. Decorative in Action (Default)
When paired with visible text, icons default to `decorative={true}` and render `aria-hidden="true"`:
```tsx
<Button size="md">
  <SearchIcon />
  <span>Search Flights</span>
</Button>
```

#### 2. Standalone Meaningful Icon
Requires an accessible name via `title` or `aria-label`:
```tsx
<AircraftIcon
  decorative={false}
  title="Fleet Aircraft VN-A899"
  size="lg"
/>
```

#### 3. Airdata Signature Accent
The brand accent layer (`theme.brand.primary`) is strictly reserved for the 6 signature aviation icons. Mono utility icons and status icons safely ignore `accent={true}` in runtime code:
```tsx
<AircraftIcon accent size="md" />
```

---

## Token Usage & CSS Variables

Product applications should consume semantic and theme CSS variables, treating primitives as lower-level escape hatches:

```css
/* Recommended: Semantic Tokens */
.custom-panel {
  background-color: var(--ds-color-surface-default);
  color: var(--ds-color-text-primary);
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-theme-radius-md);
  padding: var(--ds-primitive-space-16);
}

/* Recommended: Theme Brand Variables */
.custom-highlight {
  color: var(--ds-theme-brand-primary);
}
```

---

## Next.js 14+ App Router Guidance

### Root Layout CSS Import
Import `@airdata/design-system/styles.css` once in your root `app/layout.tsx`. Do not import global stylesheets inside arbitrary leaf components.

```tsx
// app/layout.tsx
import * as React from 'react';
import '@airdata/design-system/styles.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="airdata">
      <body>{children}</body>
    </html>
  );
}
```

### Server vs Client Boundary
- **Server-Safe Package Root**: Node SSR execution and Next.js 14 App Router production builds are verified. Static presentation components (`Button`, `Badge`, `Alert`, `Table`, `Icon`, direct SVGs) emit standard markup without browser-only dependencies.
- **Interactive Leaf Boundaries**: Stateful overlay and form components (`Combobox`, `Dialog`, `Popover`, `Menu`, `Tooltip`, `DataTable`) declare `'use client'` internally at the leaf boundary. Consumers can import them into App Router layouts and pages without manually adding `'use client'` to parent wrappers.

---

## Accessibility & WCAG-Informed Design

The design system prioritizes accessible user experience across all form controls, overlays, and data views:
- **Native Semantics**: Native HTML semantics (`<button>`, `<input>`, `<table>`) are preferred throughout; ARIA is used deliberately for custom disclosure, combobox, and dialog interactions.
- **Keyboard & Focus**: Tested roving focus, arrow key navigation, Tab/Shift+Tab trapping, and Escape key dismissal contracts.
- **Focus Rings**: Dual-ring 2px solid offset indicator (`--ds-theme-brand-focus` with 2px contrast gap) ensuring clear focus visibility across backgrounds.
- **Contrast Audits**: Text contrast and required interactive UI boundaries are audited against applicable WCAG contrast criteria. Decorative separators and disabled states may use lower contrast where those criteria do not apply.
- **High Contrast & Reduced Motion**: Full support for Windows Forced Colors (`forced-colors: active`) and `prefers-reduced-motion: reduce`.
- **Scope**: The package is engineered according to accessibility best practices; individual product applications must conduct their own contextual accessibility audits for full WCAG compliance certification.

---

## TypeScript Support

The package emits complete `.d.ts` declaration maps. All component props, size enums, variant unions, and token contracts are strongly typed:

```tsx
import type {
  ButtonProps,
  DataTableProps,
  DataTableColumn,
  IconProps,
  PopoverProps,
} from '@airdata/design-system';
```

---

## Versioning & Deprecation Policy

### Semantic Versioning
- **MAJOR (x.0.0)**: Breaking API changes, token removals, or DOM hierarchy alterations.
- **MINOR (0.x.0)**: New backward-compatible components, props, icons, or tokens.
- **PATCH (0.0.x)**: Backward-compatible bug, accessibility, or visual corrections.

### Deprecation Contract
1. Deprecated APIs are marked via JSDoc `@deprecated` indicating the recommended alternative.
2. Deprecated APIs are maintained for at least one minor release cycle before removal in a major release.

---

## Browser & Platform Expectations

- **Evergreen Browsers**: Chrome (latest 2), Edge (latest 2), Firefox (latest 2), Safari (latest 2, iOS 16+).
- **Responsive Zoom**: Full layout fidelity tested up to 200% page zoom without content clipping.
- **Forced Colors**: Automated CSS contracts for High Contrast Mode.

---

## Internal Development & Contribution

See repository documentation:
- Foundation Architecture: [docs/component-foundation.md](./docs/component-foundation.md)
- Iconography System: [docs/iconography.md](./docs/iconography.md)
- Release Candidate Documentation: [release/README.md](./release/README.md)
- QA Gallery: [qa/iconography-preview.html](./qa/iconography-preview.html)
- Changelog: [CHANGELOG.md](./CHANGELOG.md)

---

## License

Private and proprietary. Unauthorized copying, distribution, or public publishing is strictly prohibited.

## Font chữ

Import `@airdata/design-system/styles.css` một lần ở entry point. Hai tệp WOFF2 Airdata UI (đứng và nghiêng, độ đậm 200–800) được đóng gói cùng CSS. Khi triển khai CSS tĩnh, giữ thư mục `fonts/` cạnh `styles.css` ở gốc package. [Giấy phép font](fonts/LICENSE.txt)
