# Airdata Design System — Developer Onboarding Guide

This guide provides step-by-step instructions for integrating `@airdata/design-system` into internal Airdata web applications, dashboards, and flight operations consoles.

---

## 1. Package Installation Workflow

### Local Audited Tarball Installation
> [!IMPORTANT]
> `@airdata/design-system` is an internal, proprietary library. It is **NOT** published to the public npm registry or GitHub Packages. Installation in consuming applications must be performed via the verified local release candidate tarball.

To consume the package:

1. **Obtain the Audited Release Tarball**:
   In the design system repository, run:
   ```bash
   npm run build
   npm pack
   ```
   This generates `airdata-design-system-0.1.0.tgz` in the repository root.

2. **Install in Your Application**:
   Install the tarball along with the required React 18 peer dependencies:
   ```bash
   npm install /path/to/airdata-design-system-0.1.0.tgz react@18.3.1 react-dom@18.3.1
   ```

3. **Verify Installed Package Hygiene**:
   Your application's `node_modules/@airdata/design-system/` should contain only:
   - `dist/` (compiled CommonJS code and TypeScript declarations)
   - `styles.css` (canonical precompiled stylesheet)
   - `package.json`, `README.md`, `CHANGELOG.md`
   *(Zero test suites, source files, or internal tooling are leaked into the bundle).*

---

## 2. Environment & Compiler Configuration

### Supported Runtime Baseline
- **React & ReactDOM**: Peer dependency `^18.3.0` (Verified on `18.3.1`). *React 19 is explicitly NOT claimed or certified.*
- **Next.js**: Fully supported on Next.js `14.2.x` App Router (Tested on `14.2.15`).
- **TypeScript**: TypeScript `5.x` (Tested on `5.6.2`, target: `ES2020`).

### Public Package Exports & Subpaths
The package exposes four explicit entrypoints:
- `@airdata/design-system`: All 23 production React component families.
- `@airdata/design-system/styles.css`: Canonical package-root stylesheet.
- `@airdata/design-system/tokens`: Compiled design tokens JS objects and type definitions.
- `@airdata/design-system/icons`: Direct access to all 27 seed icon components.

### TypeScript Configuration (`tsconfig.json`)
To ensure TypeScript resolves the package's subpath exports (`./tokens`, `./icons`) accurately, configure `moduleResolution` to either `bundler` or `node16`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true
  }
}
```

---

## 3. Stylesheet Integration

Import the canonical design system stylesheet once at the application root:

### In Next.js 14 App Router (`app/layout.tsx`):
```tsx
import type { Metadata } from 'next';
import '@airdata/design-system/styles.css';

export const metadata: Metadata = {
  title: 'Airdata Flight Telemetry Console',
  description: 'Enterprise operations dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="airdata" data-color-scheme="light">
      <body>{children}</body>
    </html>
  );
}
```

### In Vite / Create React App (`src/main.tsx`):
```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import '@airdata/design-system/styles.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <div data-theme="airdata" data-color-scheme="light">
      <App />
    </div>
  </React.StrictMode>
);
```

---

## 4. Production API Code Examples

### A. Buttons & IconButtons
```tsx
import { Button, IconButton } from '@airdata/design-system';
import { AircraftIcon, DownloadIcon } from '@airdata/design-system/icons';

export function ActionToolbar() {
  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
      {/* Primary action with dual-tone signature icon */}
      <Button variant="primary" size="md" leftIcon={<AircraftIcon accent />}>
        Deploy Telemetry
      </Button>

      {/* Secondary outline button */}
      <Button variant="outline" size="md">
        Cancel Flight
      </Button>

      {/* Accessible icon-only button (aria-label is mandatory) */}
      <IconButton
        variant="ghost"
        size="md"
        aria-label="Download flight manifest"
        icon={<DownloadIcon />}
      />
    </div>
  );
}
```

### B. Form Controls (Input, Textarea, Combobox)
```tsx
'use client';

import * as React from 'react';
import { Input, Textarea, Combobox, ComboboxOption } from '@airdata/design-system';

const AIRPORTS: readonly ComboboxOption[] = [
  { value: 'HAN', label: 'Nội Bài International (HAN) — Hà Nội' },
  { value: 'SGN', label: 'Tân Sơn Nhất International (SGN) — TP. Hồ Chí Minh' },
  { value: 'DAD', label: 'Đà Nẵng International (DAD) — Đà Nẵng' },
];

export function FlightPlanForm() {
  const [airport, setAirport] = React.useState('HAN');
  const [callsign, setCallsign] = React.useState('');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '400px' }}>
      <Input
        label="Flight Callsign"
        placeholder="e.g. VN-218"
        value={callsign}
        onChange={(e) => setCallsign(e.target.value)}
        helperText="Enter official ICAO flight designator"
      />

      <Combobox
        label="Departure Airport"
        options={AIRPORTS}
        value={airport}
        onChange={(val) => setAirport(val)}
        placeholder="Select departure..."
      />

      <Textarea
        label="Pilot Route Remarks"
        placeholder="Enter weather clearances, altitude deviations..."
        rows={4}
      />
    </div>
  );
}
```

### C. Accessible Dialog / Modal
```tsx
'use client';

import {
  Button,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@airdata/design-system';

export function EmergencyOverrideModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive" size="md">Emergency Override</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Radar Transponder Override</DialogTitle>
          <DialogDescription>
            This action will squawk code 7700 to regional air traffic control. Immediate clearance response will be required.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost" size="md">Stand Down</Button>
          </DialogClose>
          <Button variant="destructive" size="md">Broadcast Squawk 7700</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### D. Mission-Critical DataTable with Sorting & Density
```tsx
'use client';

import * as React from 'react';
import { DataTable, DataTableColumn } from '@airdata/design-system';
import { Badge } from '@airdata/design-system';

interface AircraftTelemetry {
  id: string;
  tailNumber: string;
  model: string;
  altitudeFt: number;
  groundSpeedKnots: number;
  status: 'airborne' | 'holding' | 'landed';
}

const FLEET_DATA: AircraftTelemetry[] = [
  { id: '1', tailNumber: 'VN-A861', model: 'Boeing 787-9', altitudeFt: 36000, groundSpeedKnots: 495, status: 'airborne' },
  { id: '2', tailNumber: 'VN-A898', model: 'Airbus A350-900', altitudeFt: 38000, groundSpeedKnots: 510, status: 'airborne' },
  { id: '3', tailNumber: 'VN-A601', model: 'Airbus A321neo', altitudeFt: 12000, groundSpeedKnots: 280, status: 'holding' },
];

const COLUMNS: DataTableColumn<AircraftTelemetry>[] = [
  { key: 'tailNumber', header: 'Tail Number', sortable: true },
  { key: 'model', header: 'Aircraft Model' },
  {
    key: 'altitudeFt',
    header: 'Altitude (ft)',
    sortable: true,
    render: (row) => `${row.altitudeFt.toLocaleString()} ft`,
  },
  {
    key: 'groundSpeedKnots',
    header: 'Speed (kts)',
    sortable: true,
    render: (row) => `${row.groundSpeedKnots} kts`,
  },
  {
    key: 'status',
    header: 'Mission Status',
    render: (row) => (
      <Badge variant={row.status === 'airborne' ? 'success' : 'warning'}>
        {row.status.toUpperCase()}
      </Badge>
    ),
  },
];

export function FleetLiveMonitor() {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  return (
    <DataTable
      columns={COLUMNS}
      data={FLEET_DATA}
      keyField="id"
      density="compact" // Strict density contract: 'compact' | 'comfortable'
      selectable
      selectedRowIds={selectedIds}
      onSelectionChange={setSelectedIds}
      sortMode="client"
      caption="Live Vietnam Operations Airspace Telemetry"
    />
  );
}
```

### E. Iconography System
```tsx
import { Icon } from '@airdata/design-system';
import {
  AircraftIcon,
  RadarIcon,
  HomeIcon,
  SortNeutralIcon,
  SortAscendingIcon,
  SortDescendingIcon,
} from '@airdata/design-system/icons';

export function NavigationPanel() {
  return (
    <div style={{ display: 'flex', gap: '12px' }}>
      {/* Signature aviation icon with dual-tone green accent */}
      <AircraftIcon size="md" accent />
      <RadarIcon size="md" accent />

      {/* Mono utility icon (accent suppressed) */}
      <HomeIcon size="md" />

      {/* Official DataTable sorting targets */}
      <SortNeutralIcon size="sm" />
      <SortAscendingIcon size="sm" />
      <SortDescendingIcon size="sm" />
    </div>
  );
}
```

---

## 5. Next.js 14 App Router & SSR Best Practices

1. **Client Component Boundaries**:
   Components containing interactive state, popovers, portals, or keyboard event listeners must be used inside Client Components (`'use client'`). These include:
   - `Combobox`, `Select`
   - `Dialog`, `Popover`, `Menu`, `Tooltip`
   - `Tabs`
2. **Server-Renderable Primitives**:
   Non-interactive presentation components render cleanly on the server without client JavaScript:
   - `Button`, `IconButton`
   - `Badge`, `Alert`, `Spinner`, `Progress`
   - `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`
   - All 27 icons from `@airdata/design-system/icons`
3. **Hydration Integrity**:
   Always wrap the root app layout with `<html data-theme="airdata" data-color-scheme="light">` to prevent theme flash and CSS variable computation mismatches during client hydration.

---

## 6. Accessibility Responsibilities

Consuming engineers are responsible for:
- Providing explicit `aria-label` or `aria-labelledby` attributes whenever using `IconButton` or icon-only buttons.
- Ensuring every `Dialog` instance has a discernible `DialogTitle` to satisfy WAI-ARIA modal dialog requirements.
- Verifying custom data table cell renderings maintain high-contrast legibility in Windows Forced Colors mode (`forced-colors: active`).

For full component specifications and property tables, proceed to the [Component Catalog](component-catalog.md).
