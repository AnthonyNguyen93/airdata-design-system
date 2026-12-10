# Airdata Design System — Troubleshooting & Diagnostic Guide

This guide details resolutions for common integration challenges, compiler diagnostics, and runtime errors encountered when consuming `@airdata/design-system`.

---

## 1. Missing Styles / Unstyled Component Markup

### Symptom:
Components render plain HTML without borders, padding, colors, or typography. Inspecting the DOM reveals elements have classes like `ds-button` or `ds-input`, but no CSS rules apply.

### Root Cause:
The canonical design system stylesheet has not been imported at the application's root entrypoint.

### Resolution:
Import `@airdata/design-system/styles.css` in your root layout:
- **Next.js App Router (`app/layout.tsx`)**:
  ```tsx
  import '@airdata/design-system/styles.css';
  ```
- **Vite / SPA (`src/main.tsx` or `src/index.tsx`)**:
  ```tsx
  import '@airdata/design-system/styles.css';
  ```
Ensure your HTML root element sets the design system theme attribute:
```html
<html data-theme="airdata" data-color-scheme="light">
```

---

## 2. Next.js 14 App Router: "Event Handlers Cannot Be Passed to Client Component Props"

### Symptom:
When rendering `Dialog`, `Popover`, `Combobox`, `Select`, `Tabs`, or `Menu` in Next.js Server Components, you encounter:
```text
Error: Event handlers cannot be passed to Client Component props.
<... onClick={function onClick} ...>
```

### Root Cause:
Interactive components require client-side DOM event listeners, portals, and React state hooks (`useState`, `useEffect`). In Next.js App Router, components default to React Server Components unless marked otherwise.

### Resolution:
Add the `'use client';` directive to the top of the file containing the interactive component:
```tsx
'use client';

import { Dialog, DialogTrigger, DialogContent, Button } from '@airdata/design-system';

export function FlightActionModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="primary">Review Flight Plan</Button>
      </DialogTrigger>
      <DialogContent>...</DialogContent>
    </Dialog>
  );
}
```

---

## 3. TypeScript Error TS2307: "Cannot Find Module '@airdata/design-system/tokens'"

### Symptom:
When importing from subpaths like `@airdata/design-system/tokens` or `@airdata/design-system/icons`:
```text
error TS2307: Cannot find module '@airdata/design-system/tokens' or its corresponding type declarations.
Consider updating to 'node16', 'nodenext', or 'bundler'.
```

### Root Cause:
The consumer application's `tsconfig.json` uses legacy `node10` module resolution (`"moduleResolution": "node"`), which does not support the modern package.json `"exports"` field.

### Resolution:
In your `tsconfig.json`, update `moduleResolution` to either `bundler` (for Vite, Next.js, Webpack 5) or `node16` (for Node CommonJS/ESM):
```json
{
  "compilerOptions": {
    "moduleResolution": "bundler"
  }
}
```

---

## 4. Invalid Table or DataTable Density Error

### Symptom:
TypeScript reports:
```text
Type '"normal"' is not assignable to type 'DataTableDensity | undefined'.
Did you mean '"compact"' or '"comfortable"'?
```

### Root Cause:
Airdata enforces a strict dual-density contract: only `compact` and `comfortable` are permitted. Generic terms like `normal`, `relaxed`, or `standard` are intentionally rejected.

### Resolution:
Update your density prop to use either `compact` or `comfortable`:
```tsx
// Incorrect:
<DataTable density="normal" ... />

// Correct:
<DataTable density="compact" ... />
// or:
<DataTable density="comfortable" ... />
```

---

## 5. Icon Accent Property Not Displaying Green Layer

### Symptom:
Passing `accent={true}` to an icon has no visual effect or fails TypeScript type-checking.

### Root Cause:
The dual-tone brand accent property (`accent`) is strictly restricted to the **6 Signature Aviation icons**:
- `AircraftIcon`
- `AirportIcon`
- `RouteIcon`
- `MapIcon`
- `RadarIcon`
- `FlightAnalyticsIcon`

Mono Utility icons (`HomeIcon`, `SearchIcon`, `SettingsIcon`, etc.), Status icons (`WarningIcon`, `ErrorIcon`), and Sort Target icons (`SortNeutralIcon`, etc.) are designed to be strictly monochrome to preserve semantic clarity.

### Resolution:
Use `accent` only on the 6 Signature Aviation icons:
```tsx
// Signature icon with accent:
<AircraftIcon size="lg" accent={true} />

// Mono utility icon (no accent prop):
<SearchIcon size="md" />
```

---

## 6. Peer Dependency Warnings During npm Install

### Symptom:
When installing `@airdata/design-system-0.1.0.tgz`, npm prints:
```text
npm WARN ERESOLVE overriding peer dependency
npm WARN While resolving: @airdata/design-system@0.1.0
npm WARN Found: react@19.0.0
npm WARN peer react@"^18.3.0" from @airdata/design-system@0.1.0
```

### Root Cause:
`@airdata/design-system` strictly enforces React `^18.3.0` as a peer dependency. React 19 is not supported or certified in the `0.1.0` release baseline.

### Resolution:
Install compatible React and ReactDOM 18.3.1 packages:
```bash
npm install react@18.3.1 react-dom@18.3.1
```

---

## 7. Dark Mode Styling Inconsistencies

### Symptom:
Applying `data-color-scheme="dark"` results in unstyled areas or mismatched contrasts.

### Root Cause:
Light mode is the current approved production baseline. While semantic dark tokens exist under `[data-color-scheme="dark"]`, dark mode remains **provisional** and has not been certified across the full component library for production release.

### Resolution:
Ensure mission-critical aviation cockpits operate with the approved light mode baseline:
```html
<html data-theme="airdata" data-color-scheme="light">
```

For further assistance, consult the [Developer Onboarding Guide](../handoff/developer-onboarding.md) or submit a proposal via the [Governance Process](governance.md).
